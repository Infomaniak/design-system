import { loadRemoteCss } from '../../../helpers/load-remote-css.ts';
import { BASE_FONT_CSS_URL_DEFAULT } from './base-font-css-url-default.ts';

/**
 * Returns the base font CSS URL configured through the Vite environment (import.meta),
 * falling back to the default font CSS URL when no value is set.
 */
export function getViteBaseFontCssUrlFromImportMeta() {
  return import.meta.env.VITE_BASE_FONT_CSS_URL ?? BASE_FONT_CSS_URL_DEFAULT;
}

export function loadBaseFontCss(): Promise<void> {
  return loadRemoteCss(getViteBaseFontCssUrlFromImportMeta());
}
