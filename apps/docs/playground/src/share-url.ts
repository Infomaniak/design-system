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

export interface ShareUrlSync {
  load(config: PlaygroundProjectManifest): void;
  applyHash(): Promise<void>;
  /**
   * The current project serialized at call time — the address bar's hash only
   * follows after the debounce.
   */
  shareUrl(): Promise<string>;
  reset(): void;
}

const HASH_DEBOUNCE_MS = 400;

export function createShareUrlSync(
  project: ShareableProject,
  options: ShareUrlSyncOptions,
): ShareUrlSync {
  const {
    defaultConfig,
    debounceMs = HASH_DEBOUNCE_MS,
    encode = encodeConfig,
    decode = decodeConfig,
  } = options;

  const currentUrl = (): string => location.pathname + location.search + location.hash;

  /*
   * URL of the loaded state: when the files return to it, the URL must go back
   * too — re-encoding is not guaranteed to reproduce the hash they loaded from.
   */
  let pristineUrl = currentUrl();

  let hashTimeout: number | undefined = undefined;
  let latestEncode = 0;
  let latestDecode = 0;

  const load = (config: PlaygroundProjectManifest): void => {
    project.config = config;
    pristineUrl = currentUrl();
  };

  project.addEventListener('compileDone', () => {
    window.clearTimeout(hashTimeout);
    hashTimeout = window.setTimeout(() => {
      const currentConfig = project.config;
      if (currentConfig === undefined) {
        return;
      }
      if (!project.modified) {
        // An in-flight encode must not resurrect the edited snippet in the URL.
        latestEncode++;
        if (currentUrl() !== pristineUrl) {
          history.replaceState(null, '', pristineUrl);
        }
        return;
      }
      const request = ++latestEncode;
      void encode(currentConfig).then((payload) => {
        // Ignore stale encodings: a newer edit must win.
        if (payload !== undefined && request === latestEncode) {
          const url = `#${SHARE_HASH_KEY}=${payload}`;
          if (url !== location.hash) {
            history.replaceState(null, '', url);
          }
        }
      });
    }, debounceMs);
  });

  // Our own `replaceState` updates don't fire `hashchange`, so there is no loop.
  const applyHash = async (): Promise<void> => {
    const request = ++latestDecode;
    const incomingConfig = await decode(location.hash);
    // Ignore stale decodes when several hash changes race.
    if (request !== latestDecode) {
      return;
    }
    if (incomingConfig !== undefined) {
      load(incomingConfig);
    } else if (project.config === undefined) {
      // Nothing is loaded yet (initial page load).
      load(structuredClone(defaultConfig));
    }
  };

  const shareUrl = async (): Promise<string> => {
    const currentConfig = project.config;
    if (currentConfig === undefined || !project.modified) {
      return new URL(pristineUrl, location.href).href;
    }
    const payload = await encode(currentConfig);
    if (payload === undefined) {
      // No serializable payload (e.g. no CompressionStream): keep the current URL.
      return location.href;
    }
    return new URL(`#${SHARE_HASH_KEY}=${payload}`, location.href).href;
  };

  const reset = (): void => {
    // Cancel everything in flight: a late encode must not resurrect the edited
    // hash, and a pending decode must not overwrite the reset project.
    window.clearTimeout(hashTimeout);
    latestEncode++;
    latestDecode++;
    history.replaceState(null, '', location.pathname + location.search);
    load(structuredClone(defaultConfig));
  };

  return { load, applyHash, shareUrl, reset };
}
