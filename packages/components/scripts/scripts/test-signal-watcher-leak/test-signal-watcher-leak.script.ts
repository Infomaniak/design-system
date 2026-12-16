import type { Window } from 'happy-dom';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
// The icon SVG cache persists in IndexedDB (via `idb`): polyfill it globally for Node.
import 'fake-indexeddb/auto';
import { setupHappyDomGlobals } from '../../../../../scripts/helpers/dom/setup-happy-dom-globals/setup-happy-dom-globals.ts';
import { Logger } from '../../../../../scripts/helpers/log/logger.ts';
import type { RunScriptNotification } from '../../../../../scripts/helpers/misc/run-script/notification/run-script-notification.ts';
import { runScript } from '../../../../../scripts/helpers/misc/run-script/run-script.ts';

const COMPONENTS_DIR: string = join(dirname(fileURLToPath(import.meta.url)), '../../..');

const VENDORED_SIGNAL_WATCHER: string = join(
  COMPONENTS_DIR,
  'src/vendors/lit-labs-signals/lib/signal-watcher.js',
);

const DIST_PUBLIC_API: string = join(COMPONENTS_DIR, 'dist/public-api.js');

const ELEMENTS_COUNT: number = 500;

const GC_ROUNDS_MAX: number = 250;

const GC_ROUND_WAIT_MS: number = 10;

await runScript(
  'test-signal-watcher-leak',
  async (logger: Logger): Promise<RunScriptNotification | void> => {
    if (typeof (globalThis as { readonly gc?: () => void }).gc !== 'function') {
      throw new Error('This test must run with the `--expose-gc` Node.js flag.');
    }

    const target: string = getOptionValue('--target') ?? VENDORED_SIGNAL_WATCHER;

    logger.info(`Scenario 1/2: SignalWatcher probe, target: ${target}`);
    await testSignalWatcherProbe(target, logger);

    if (existsSync(DIST_PUBLIC_API)) {
      logger.info('Scenario 2/2: esds-icon components, target: the built artifact (dist/)');
      await testEsdsIconComponents(logger);
    } else {
      logger.info(
        'Scenario 2/2: SKIPPED — dist/public-api.js not found (run `yarn build:components` first).',
      );
    }

    logger.info(
      `PASS: all ${ELEMENTS_COUNT} elements of every scenario were garbage-collected after disconnection.`,
    );
  },
);

function getOptionValue(name: string): string | undefined {
  const index: number = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

function forceGarbageCollection(): void {
  (globalThis as { readonly gc?: () => void }).gc?.();
}

/** An element created by the happy-dom document: not the DOM-lib `Element` type. */
type HappyDomCreatedElement = ReturnType<Window['document']['createElement']>;

/**
 * Mounts then unmounts `ELEMENTS_COUNT` elements and asserts that every instance becomes
 * garbage-collectable once disconnected.
 *
 * Against the unpatched `@lit-labs/signals`, the `FinalizationRegistry` cell (target: element,
 * held: watcher) forms an uncollectable cycle with the internal watcher `WeakMap`: 0 element is
 * ever collected (reproduced with `npm pack @lit-labs/signals@0.3.0` + `--target <extracted
 * lib/signal-watcher.js>`). Against the vendored patched module, all elements must be collected.
 */
async function testSignalWatcherProbe(target: string, logger: Logger): Promise<void> {
  const { window } = setupHappyDomGlobals();

  const { LitElement } = await import('lit');
  const { SignalWatcher } = (await import(pathToFileURL(target).href)) as {
    readonly SignalWatcher: <T extends new (...args: unknown[]) => object>(base: T) => T;
  };

  class LeakProbeElement extends LitElement {}

  // lit's types extend the DOM-lib `HTMLElement` while happy-dom exposes its own: cast for the
  // registration call (the runtime prototype chain is the happy-dom one, verified by this test).
  const WatchedProbeElement = SignalWatcher(
    LeakProbeElement,
  ) as unknown as typeof window.HTMLElement;

  window.customElements.define('test-signal-watcher-leak-probe', WatchedProbeElement);

  const createElement = (): HappyDomCreatedElement => {
    return window.document.createElement('test-signal-watcher-leak-probe');
  };

  await assertAllElementsAreCollectable('signal-watcher probe', window, createElement, logger);
}

/**
 * Same assertion against the real `esds-icon` component from the built artifact — this is the
 * component shape consumers actually mount. Network and storage are stubbed so the icon loading
 * path runs deterministically in Node.
 */
async function testEsdsIconComponents(logger: Logger): Promise<void> {
  const { window } = setupHappyDomGlobals();

  stubIconifyFetch();
  stubIntersectionObserver();

  await import(pathToFileURL(DIST_PUBLIC_API).href);

  const createElement = (): HappyDomCreatedElement => {
    const element: HappyDomCreatedElement = window.document.createElement('esds-icon');
    element.setAttribute('name', 'test:leak');
    return element;
  };

  await assertAllElementsAreCollectable('esds-icon', window, createElement, logger);
}

function stubIconifyFetch(): void {
  globalThis.fetch = (async (input: RequestInfo | URL): Promise<Response> => {
    const url: string = input instanceof URL ? input.href : String(input);

    if (url.includes('/last-modified')) {
      return new Response(JSON.stringify({ lastModified: { test: 1 } }));
    }

    if (url.endsWith('/test.json')) {
      return new Response(
        JSON.stringify({
          icons: { leak: { body: '<circle cx="8" cy="8" r="6"/>', width: 16, height: 16 } },
        }),
      );
    }

    return new Response('{}', { status: 404 });
  }) as typeof fetch;
}

/**
 * The real IntersectionObserver is unavailable in Node: report every observed element as
 * intersecting so the `esds-icon` loading path actually runs.
 */
function stubIntersectionObserver(): void {
  class IntersectionObserverStub {
    private readonly callback: IntersectionObserverCallback;

    public constructor(callback: IntersectionObserverCallback) {
      this.callback = callback;
    }

    public observe(target: Element): void {
      queueMicrotask(() => {
        this.callback(
          [{ isIntersecting: true, target } as unknown as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      });
    }

    public unobserve(): void {}

    public disconnect(): void {}
  }

  globalThis.IntersectionObserver =
    IntersectionObserverStub as unknown as typeof IntersectionObserver;
}

async function assertAllElementsAreCollectable(
  scenario: string,
  window: Window,
  createElement: () => HappyDomCreatedElement,
  logger: Logger,
): Promise<void> {
  const collectedIds: Set<number> = new Set();
  const collectionRegistry = new FinalizationRegistry((id: number): void => {
    collectedIds.add(id);
  });

  // Phase isolation: each phase runs in its own frame so the last iterated element reference
  // dies with the frame instead of pinning a V8 register slot (which would hide one leak).
  const mountElements = (): HappyDomCreatedElement[] => {
    const elements: HappyDomCreatedElement[] = [];
    for (let index = 0; index < ELEMENTS_COUNT; index++) {
      const element: HappyDomCreatedElement = createElement();
      window.document.body.appendChild(element);
      collectionRegistry.register(element, index);
      elements.push(element);
    }
    return elements;
  };

  const unmountElements = (elements: HappyDomCreatedElement[]): void => {
    for (const element of elements) {
      element.remove();
    }
  };

  const mountedElements: HappyDomCreatedElement[] = mountElements();
  await wait(100); // let connected callbacks, updates and watcher registrations settle

  unmountElements(mountedElements);
  mountedElements.length = 0;
  await wait(100); // let disconnected callbacks run their cleanup

  for (let round = 0; round < GC_ROUNDS_MAX && collectedIds.size < ELEMENTS_COUNT; round++) {
    forceGarbageCollection();
    await wait(GC_ROUND_WAIT_MS);
  }

  if (collectedIds.size !== ELEMENTS_COUNT) {
    const message: string = `Memory leak detected in scenario "${scenario}": only ${collectedIds.size}/${ELEMENTS_COUNT} disconnected elements were garbage-collected. See src/vendors/lit-labs-signals/README.md.`;

    logger.error(message);

    throw new Error(message);
  }
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve: () => void) => {
    setTimeout(resolve, milliseconds);
  });
}
