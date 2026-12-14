import { loadRemoteCss } from '../../../helpers/load-remote-css.ts';
import { MONO_FONT_CSS_URL_DEFAULT } from './mono-font-css-url-default.ts';

/**
 * Returns the monospace font CSS URL configured through the Vite environment (import.meta),
 * falling back to the default font CSS URL when no value is set.
 */
export function getViteMonoFontCssUrlFromImportMeta() {
  return import.meta.env.VITE_MONO_FONT_CSS_URL ?? MONO_FONT_CSS_URL_DEFAULT;
}

export function loadMonoFontCss(): Promise<void> {
  return loadRemoteCss(getViteMonoFontCssUrlFromImportMeta());
}
