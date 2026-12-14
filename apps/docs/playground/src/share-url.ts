import type { PlaygroundProjectManifest } from './default-template.ts';
import { decodeConfig, encodeConfig, SHARE_HASH_KEY } from './encode-config.ts';

export interface ShareableProject {
  config: PlaygroundProjectManifest | undefined;
  modified: boolean;
  addEventListener(type: 'compileDone', listener: () => void): void;
}

export interface ShareUrlSyncOptions {
  defaultConfig: PlaygroundProjectManifest;
  debounceMs?: number;
  encode?: typeof encodeConfig;
  decode?: typeof decodeConfig;
}

const HASH_DEBOUNCE_MS = 400;

export class ShareUrlSync {
  readonly #project: ShareableProject;
  readonly #defaultConfig: PlaygroundProjectManifest;
  readonly #debounceMs: number;
  readonly #encode: typeof encodeConfig;
  readonly #decode: typeof decodeConfig;

  /*
   * URL of the loaded state: when the files return to it, the URL must go back
   * too — re-encoding is not guaranteed to reproduce the hash they loaded from.
   */
  #pristineUrl: string;
  #loaded = false;
  #hashTimeout: number | undefined = undefined;
  #latestEncode = 0;
  #latestDecode = 0;

  constructor(project: ShareableProject, options: ShareUrlSyncOptions) {
    this.#project = project;
    this.#defaultConfig = options.defaultConfig;
    this.#debounceMs = options.debounceMs ?? HASH_DEBOUNCE_MS;
    this.#encode = options.encode ?? encodeConfig;
    this.#decode = options.decode ?? decodeConfig;
    this.#pristineUrl = this.#currentUrl();
    project.addEventListener('compileDone', () => this.#onCompileDone());
  }

  // Our own `replaceState` updates don't fire `hashchange`, so there is no loop.
  async applyHash(): Promise<void> {
    const request = ++this.#latestDecode;
    const incomingConfig = await this.#decode(location.hash);
    // Ignore stale decodes when several hash changes race.
    if (request !== this.#latestDecode) {
      return;
    }
    if (incomingConfig !== undefined) {
      this.#load(incomingConfig);
    } else if (!this.#loaded) {
      // Nothing is loaded yet (initial page load).
      this.#load(structuredClone(this.#defaultConfig));
    }
  }

  /**
   * The current project serialized at call time — the address bar's hash only
   * follows after the debounce.
   */
  async shareUrl(): Promise<string> {
    const currentConfig = this.#project.config;
    if (currentConfig === undefined || !this.#project.modified) {
      return new URL(this.#pristineUrl, location.href).href;
    }
    const payload = await this.#encode(currentConfig);
    if (payload === undefined) {
      // No serializable payload (e.g. no CompressionStream): keep the current URL.
      return location.href;
    }
    return new URL(`#${SHARE_HASH_KEY}=${payload}`, location.href).href;
  }

  reset(): void {
    // Cancel everything in flight: a late encode must not resurrect the edited
    // hash, and a pending decode must not overwrite the reset project.
    window.clearTimeout(this.#hashTimeout);
    this.#latestEncode++;
    this.#latestDecode++;
    history.replaceState(null, '', location.pathname + location.search);
    this.#load(structuredClone(this.#defaultConfig));
  }

  #currentUrl(): string {
    return location.pathname + location.search + location.hash;
  }

  #load(config: PlaygroundProjectManifest): void {
    this.#project.config = config;
    this.#loaded = true;
    this.#pristineUrl = this.#currentUrl();
  }

  #onCompileDone(): void {
    window.clearTimeout(this.#hashTimeout);
    this.#hashTimeout = window.setTimeout(() => {
      const currentConfig = this.#project.config;
      if (currentConfig === undefined) {
        return;
      }
      if (!this.#project.modified) {
        // An in-flight encode must not resurrect the edited snippet in the URL.
        this.#latestEncode++;
        if (this.#currentUrl() !== this.#pristineUrl) {
          history.replaceState(null, '', this.#pristineUrl);
        }
        return;
      }
      const request = ++this.#latestEncode;
      void this.#encode(currentConfig).then((payload) => {
        // Ignore stale encodings: a newer edit must win.
        if (payload !== undefined && request === this.#latestEncode) {
          const url = `#${SHARE_HASH_KEY}=${payload}`;
          if (url !== location.hash) {
            history.replaceState(null, '', url);
          }
        }
      });
    }, this.#debounceMs);
  }
}
