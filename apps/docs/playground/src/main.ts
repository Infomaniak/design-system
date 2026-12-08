import '@infomaniak-design-system/tokens/dist/web/css/tokens.root.css';
import 'playground-elements/playground-file-editor.js';
import 'playground-elements/playground-preview.js';
import 'playground-elements/playground-project.js';
import 'playground-elements/playground-tab-bar.js';
import { DEFAULT_PROJECT_FILES, type PlaygroundProjectManifest } from './default-template.ts';
import { createShareUrlSync } from './share-url.ts';
import './theme.css';

/**
 * Base URL of the untrusted-code sandbox: the `playground-projects/` space of
 * the same playground-elements version as the bundled components (the default
 * would resolve relative to this bundle, i.e. our own origin — insecure).
 * Baked at build time from the installed package version (see
 * vite.playground.config.ts).
 */
declare const PLAYGROUND_SANDBOX_BASE_URL: string;

interface PlaygroundProjectElement extends HTMLElement {
  config: PlaygroundProjectManifest;
  modified: boolean;
  sandboxBaseUrl: string;
}

const project = document.querySelector<PlaygroundProjectElement>('#project')!;
project.sandboxBaseUrl = PLAYGROUND_SANDBOX_BASE_URL;

const defaultConfig: PlaygroundProjectManifest = { files: structuredClone(DEFAULT_PROJECT_FILES) };

const shareUrlSync = createShareUrlSync(project, { defaultConfig });
window.addEventListener('hashchange', () => {
  void shareUrlSync.applyHash();
});

const copyLinkButton = document.querySelector<HTMLButtonElement>('#copy-link')!;
copyLinkButton.addEventListener('click', async () => {
  try {
    // Serialize at click time: the address bar's hash lags behind the edits
    // (debounce + async compression) and would copy the previous snippet.
    await navigator.clipboard.writeText(await shareUrlSync.shareUrl());
    copyLinkButton.textContent = 'Copied!';
  } catch (error) {
    console.error('Failed to copy the share link:', error);
    copyLinkButton.textContent = 'Copy failed';
  }
  window.setTimeout(() => {
    copyLinkButton.textContent = 'Copy link';
  }, 1500);
});

const resetButton = document.querySelector<HTMLButtonElement>('#reset')!;
resetButton.addEventListener('click', () => {
  // Strip the hash before loading: the reset project is the URL's new state.
  history.replaceState(null, '', location.pathname + location.search);
  shareUrlSync.load(structuredClone(defaultConfig));
});

/* Initial load: apply the shared snippet when a hash is present. */
void shareUrlSync.applyHash();
