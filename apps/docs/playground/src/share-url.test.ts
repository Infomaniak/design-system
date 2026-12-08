import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlaygroundProjectManifest } from './default-template.ts';
import { decodeConfig } from './encode-config.ts';
import { createShareUrlSync, type ShareableProject } from './share-url.ts';

const DEFAULT_CONFIG: PlaygroundProjectManifest = {
  files: { 'index.html': { content: '<body>Default</body>' } },
};
const LOADED_CONFIG: PlaygroundProjectManifest = {
  files: { 'index.html': { content: '<body>Loaded</body>' } },
};
const EDITED_CONFIG: PlaygroundProjectManifest = {
  files: { 'index.html': { content: '<body>Edited</body>' } },
};
const SHARED_HASH = '#code=shared';

class FakeProject implements ShareableProject {
  config: PlaygroundProjectManifest | undefined;
  modified = false;

  private readonly compileDoneListeners: Array<() => void> = [];

  addEventListener(_type: 'compileDone', listener: () => void): void {
    this.compileDoneListeners.push(listener);
  }

  compileDone(): void {
    for (const listener of this.compileDoneListeners) {
      listener();
    }
  }
}

/** URL-safe payload derived from the file contents, readable in assertions. */
function fakePayload(config: PlaygroundProjectManifest): string {
  const contents = Object.values(config.files ?? {})
    .map((file) => file.content)
    .join('-');
  return `p-${contents.replace(/[^a-zA-Z0-9]+/g, '')}`;
}

/** Injected encoder emitting `fakePayload` so tests can predict the URL. */
const fakeEncode = vi.fn(async (config: PlaygroundProjectManifest): Promise<string | undefined> =>
  fakePayload(config),
);

const url = (): string => location.pathname + location.search + location.hash;

beforeEach(() => {
  vi.useFakeTimers();
  history.replaceState(null, '', '/');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('createShareUrlSync', () => {
  describe('applyHash', () => {
    it('should load the fallback and record the hash-less URL when no snippet is present', async () => {
      const project = new FakeProject();
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG });
      await sync.applyHash();
      expect(project.config).toEqual(DEFAULT_CONFIG);
      expect(project.config).not.toBe(DEFAULT_CONFIG);
      expect(url()).toBe('/');
    });

    it('should load the decoded snippet over the fallback when the hash carries one', async () => {
      history.replaceState(null, '', `/${SHARED_HASH}`);
      const decode = vi.fn(async (hash: string) =>
        hash === SHARED_HASH ? LOADED_CONFIG : undefined,
      );
      const project = new FakeProject();
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, decode });
      await sync.applyHash();
      expect(project.config).toEqual(LOADED_CONFIG);
      expect(url()).toBe(`/${SHARED_HASH}`);
    });

    it('should keep the current project when the hash is undecodable mid-session', async () => {
      const project = new FakeProject();
      const decode = vi.fn(async () => undefined);
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, decode });
      sync.load(DEFAULT_CONFIG);
      history.replaceState(null, '', '/#not-a-snippet');
      await sync.applyHash();
      expect(project.config).toEqual(DEFAULT_CONFIG);
    });

    it('should ignore a decode resolving after a newer hash change', async () => {
      const project = new FakeProject();
      const pending: Array<(config: PlaygroundProjectManifest | undefined) => void> = [];
      const decode = vi.fn(
        (_hash: string): Promise<PlaygroundProjectManifest | undefined> =>
          new Promise((resolve) => pending.push(resolve)),
      );
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, decode });
      const first = sync.applyHash();
      const second = sync.applyHash();
      pending[1]?.(EDITED_CONFIG);
      pending[0]?.(LOADED_CONFIG);
      await Promise.all([first, second]);
      expect(project.config).toEqual(EDITED_CONFIG);
    });
  });

  describe('compileDone', () => {
    it('should write the edited snippet to the URL after the debounce, skipping redundant writes', async () => {
      const replaceState = vi.spyOn(history, 'replaceState');
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
      });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(replaceState).toHaveBeenCalledWith(null, '', `#code=${fakePayload(EDITED_CONFIG)}`);
      expect(url()).toBe(`/#code=${fakePayload(EDITED_CONFIG)}`);
      replaceState.mockClear();
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(replaceState).not.toHaveBeenCalled();
    });

    it('should keep the URL decodable through the real codec', async () => {
      // The codec's native stream pipeline does not run under fake timers.
      vi.useRealTimers();
      const project = new FakeProject();
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, debounceMs: 1 });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(await decodeConfig(url())).toEqual(EDITED_CONFIG);
    });

    it('should restore the hash-less loaded URL when the edits are undone', async () => {
      const replaceState = vi.spyOn(history, 'replaceState');
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
      });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(url()).toBe(`/#code=${fakePayload(EDITED_CONFIG)}`);
      project.modified = false;
      project.config = DEFAULT_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(url()).toBe('/');
      replaceState.mockClear();
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(replaceState).not.toHaveBeenCalled();
    });

    it('should restore the originally shared hash when the edits are undone', async () => {
      history.replaceState(null, '', `/${SHARED_HASH}`);
      const decode = vi.fn(async (hash: string) =>
        hash === SHARED_HASH ? LOADED_CONFIG : undefined,
      );
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
        decode,
      });
      await sync.applyHash();
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(url()).toBe(`/#code=${fakePayload(EDITED_CONFIG)}`);
      project.modified = false;
      project.config = LOADED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(url()).toBe(`/${SHARED_HASH}`);
    });

    it('should not let the encode of an undone edit resurrect the edited URL', async () => {
      const project = new FakeProject();
      const pending: Array<(payload: string | undefined) => void> = [];
      const encode = vi.fn(
        (_config: PlaygroundProjectManifest): Promise<string | undefined> =>
          new Promise((resolve) => pending.push(resolve)),
      );
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, encode });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(encode).toHaveBeenCalledTimes(1);
      project.modified = false;
      project.config = DEFAULT_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(encode).toHaveBeenCalledTimes(1);
      expect(url()).toBe('/');
      pending[0]?.(fakePayload(EDITED_CONFIG));
      await vi.advanceTimersByTimeAsync(0);
      expect(url()).toBe('/');
    });

    it('should let a newer edit win over a slower older encode', async () => {
      const project = new FakeProject();
      const pending: Array<(payload: string | undefined) => void> = [];
      let calls = 0;
      const encode = vi.fn((_config: PlaygroundProjectManifest): Promise<string | undefined> =>
        calls++ === 0
          ? new Promise((resolve) => pending.push(resolve))
          : Promise.resolve(fakePayload({ files: { 'index.html': { content: 'slower' } } })),
      );
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, encode });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      project.config = LOADED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(url()).toBe(
        `/#code=${fakePayload({ files: { 'index.html': { content: 'slower' } } })}`,
      );
      pending[0]?.(fakePayload(EDITED_CONFIG));
      await vi.advanceTimersByTimeAsync(0);
      expect(url()).toBe(
        `/#code=${fakePayload({ files: { 'index.html': { content: 'slower' } } })}`,
      );
    });

    it('should leave the URL untouched when the payload cannot be encoded', async () => {
      const replaceState = vi.spyOn(history, 'replaceState');
      const project = new FakeProject();
      const encode = vi.fn(async () => undefined);
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, encode });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(replaceState).not.toHaveBeenCalled();
      expect(url()).toBe('/');
    });

    it('should leave the URL untouched when no project is loaded', async () => {
      const replaceState = vi.spyOn(history, 'replaceState');
      const project = new FakeProject();
      createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG });
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(replaceState).not.toHaveBeenCalled();
      expect(url()).toBe('/');
    });
  });

  describe('shareUrl', () => {
    it('should serialize the edited project at call time, ahead of the debounced URL', async () => {
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
      });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      expect(await sync.shareUrl()).toBe(
        new URL(`#code=${fakePayload(EDITED_CONFIG)}`, location.href).href,
      );
      expect(url()).toBe('/');
    });

    it('should return the pristine URL when the project is unmodified', async () => {
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
      });
      sync.load(DEFAULT_CONFIG);
      expect(await sync.shareUrl()).toBe(new URL('/', location.href).href);
    });

    it('should return the loaded shared URL when the project is unmodified', async () => {
      history.replaceState(null, '', `/${SHARED_HASH}`);
      const decode = vi.fn(async (hash: string) =>
        hash === SHARED_HASH ? LOADED_CONFIG : undefined,
      );
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
        decode,
      });
      await sync.applyHash();
      expect(await sync.shareUrl()).toBe(new URL(`/${SHARED_HASH}`, location.href).href);
    });

    it('should return the pristine URL when no project is loaded', async () => {
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
      });
      expect(await sync.shareUrl()).toBe(new URL('/', location.href).href);
    });

    it('should fall back to the current URL when the project cannot be serialized', async () => {
      const project = new FakeProject();
      const encode = vi.fn(async () => undefined);
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, encode });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      expect(await sync.shareUrl()).toBe(location.href);
    });
  });

  describe('reset', () => {
    it('should restore the default project and strip the hash', async () => {
      history.replaceState(null, '', `/${SHARED_HASH}`);
      const decode = vi.fn(async (hash: string) =>
        hash === SHARED_HASH ? LOADED_CONFIG : undefined,
      );
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
        decode,
      });
      await sync.applyHash();
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      expect(url()).toBe(`/#code=${fakePayload(EDITED_CONFIG)}`);
      sync.reset();
      expect(url()).toBe('/');
      expect(project.config).toEqual(DEFAULT_CONFIG);
      expect(project.config).not.toBe(DEFAULT_CONFIG);
    });

    it('should cancel the pending debounce so the edited snippet is never written', async () => {
      const replaceState = vi.spyOn(history, 'replaceState');
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
      });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      sync.reset();
      await vi.runAllTimersAsync();
      expect(replaceState).toHaveBeenCalledTimes(1);
      expect(url()).toBe('/');
    });

    it('should invalidate the encode in flight when the reset happens', async () => {
      const project = new FakeProject();
      const pending: Array<(payload: string | undefined) => void> = [];
      const encode = vi.fn(
        (_config: PlaygroundProjectManifest): Promise<string | undefined> =>
          new Promise((resolve) => pending.push(resolve)),
      );
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, encode });
      sync.load(DEFAULT_CONFIG);
      project.modified = true;
      project.config = EDITED_CONFIG;
      project.compileDone();
      await vi.runAllTimersAsync();
      sync.reset();
      pending[0]?.(fakePayload(EDITED_CONFIG));
      await vi.advanceTimersByTimeAsync(0);
      expect(url()).toBe('/');
    });

    it('should invalidate a pending decode so it cannot overwrite the reset project', async () => {
      const project = new FakeProject();
      const pending: Array<(config: PlaygroundProjectManifest | undefined) => void> = [];
      const decode = vi.fn(
        (_hash: string): Promise<PlaygroundProjectManifest | undefined> =>
          new Promise((resolve) => pending.push(resolve)),
      );
      const sync = createShareUrlSync(project, { defaultConfig: DEFAULT_CONFIG, decode });
      const applying = sync.applyHash();
      sync.reset();
      pending[0]?.(EDITED_CONFIG);
      await applying;
      expect(project.config).toEqual(DEFAULT_CONFIG);
      expect(url()).toBe('/');
    });

    it('should keep restoring a pristine default project across resets', async () => {
      const project = new FakeProject();
      const sync = createShareUrlSync(project, {
        defaultConfig: DEFAULT_CONFIG,
        encode: fakeEncode,
      });
      sync.reset();
      (project.config!.files['index.html'] as { content: string }).content = 'mutated';
      sync.reset();
      expect(project.config).toEqual(DEFAULT_CONFIG);
    });
  });
});
