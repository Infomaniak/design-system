import type { PlaygroundProjectManifest } from './default-template.ts';
import { decodeConfig, encodeConfig, SHARE_HASH_KEY } from './encode-config.ts';

/**
 * Minimal view of a `<playground-project>` needed to keep the share URL in
 * sync with the project state.
 */
export interface ShareableProject {
  config: PlaygroundProjectManifest | undefined;
  modified: boolean;
  addEventListener(type: 'compileDone', listener: () => void): void;
}

export interface ShareUrlSyncOptions {
  /**
   * Project loaded on the first `applyHash` when the page carries no
   * (or an undecodable) share hash.
   */
  defaultConfig: PlaygroundProjectManifest;
  /** Delay after a compile before the URL is updated. */
  debounceMs?: number;
  /** Test seams: default to the real share-payload codec. */
  encode?: typeof encodeConfig;
  decode?: typeof decodeConfig;
}

export interface ShareUrlSync {
  /**
   * Assign the project files and record the URL matching this loaded state.
   */
  load(config: PlaygroundProjectManifest): void;
  /**
   * Apply the snippet carried by the current hash, if any. When the hash
   * carries no (or an undecodable) snippet and no project is loaded yet, the
   * default project is loaded instead.
   */
  applyHash(): Promise<void>;
  /**
   * URL worth sharing: the current project serialized at call time, not the
   * possibly stale address bar (its hash only follows after the debounce).
   */
  shareUrl(): Promise<string>;
  /**
   * Restore the default project and URL, cancelling the debounce and
   * invalidating every pending encode and decode.
   */
  reset(): void;
}

/** Delay after a compile before the share URL is updated. */
const HASH_DEBOUNCE_MS = 400;

/**
 * Keep the location hash in sync with the project: serialize it as the user
 * edits, and restore the loaded state's URL when the project returns to it
 * (e.g. every edit undone). See `ShareUrlSync`.
 */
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
   * URL matching the project files as loaded, before any user edit. When the
   * files return to this state, the URL must go back to it too: re-encoding
   * the loaded files is not guaranteed to produce the hash they were loaded
   * from.
   */
  let pristineUrl = currentUrl();

  let hashTimeout: number | undefined = undefined;
  let latestEncode = 0;
  let latestDecode = 0;

  const load = (config: PlaygroundProjectManifest): void => {
    project.config = config;
    pristineUrl = currentUrl();
  };

  /* Live share URL: debounce the serialization of the current project state. */
  project.addEventListener('compileDone', () => {
    window.clearTimeout(hashTimeout);
    hashTimeout = window.setTimeout(() => {
      const currentConfig = project.config;
      if (currentConfig === undefined) {
        return;
      }
      if (!project.modified) {
        // The files are back to the loaded state: an edited snippet must not
        // linger in the URL, and an in-flight encode must not resurrect it.
        latestEncode++;
        if (currentUrl() !== pristineUrl) {
          history.replaceState(null, '', pristineUrl);
        }
        return;
      }
      const request = ++latestEncode;
      void encode(currentConfig).then((payload) => {
        // Ignore stale encodings: a newer edit must win, whatever resolved first.
        if (payload !== undefined && request === latestEncode) {
          const url = `#${SHARE_HASH_KEY}=${payload}`;
          if (url !== location.hash) {
            history.replaceState(null, '', url);
          }
        }
      });
    }, debounceMs);
  });

  /*
   * A hash pasted into the same tab applies the shared snippet. Our own
   * `replaceState` updates don't fire `hashchange`, so there is no loop.
   */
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
      // Nothing loaded yet (initial page load): settle on the default project.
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
      // No serializable payload (e.g. no CompressionStream): the current URL
      // is the best available approximation of the shared state.
      return location.href;
    }
    return new URL(`#${SHARE_HASH_KEY}=${payload}`, location.href).href;
  };

  const reset = (): void => {
    // Cancel everything in flight: a late encode must not resurrect the
    // edited snippet's hash, and a pending decode must not overwrite the
    // freshly restored default project.
    window.clearTimeout(hashTimeout);
    latestEncode++;
    latestDecode++;
    history.replaceState(null, '', location.pathname + location.search);
    load(structuredClone(defaultConfig));
  };

  return { load, applyHash, shareUrl, reset };
}
