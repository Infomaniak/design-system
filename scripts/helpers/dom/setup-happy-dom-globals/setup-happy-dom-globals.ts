import { Window } from 'happy-dom';

export interface SetupHappyDomGlobalsResult {
  readonly window: Window;
}

/**
 * Wires a happy-dom `Window` into the Node.js globals so browser-targeted code (lit custom
 * elements, `DOMParser`, ...) can run in a plain Node process — outside vitest.
 *
 * Must be called **before** importing any module that captures the DOM globals at evaluation
 * time (e.g. `lit`), otherwise classes end up extending the wrong `HTMLElement`.
 */
export function setupHappyDomGlobals(): SetupHappyDomGlobalsResult {
  const window = new Window({ url: 'https://localhost/' });

  Object.assign(globalThis, {
    window,
    document: window.document,
    customElements: window.customElements,
    HTMLElement: window.HTMLElement,
    Element: window.Element,
    Node: window.Node,
    DOMParser: window.DOMParser,
    CSSStyleSheet: window.CSSStyleSheet,
  });

  return { window };
}
