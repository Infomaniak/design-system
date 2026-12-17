import { BASE_FONT_CSS_URL_DEFAULT } from './base-font-css-url-default.ts';

/**
 * Returns the base font CSS URL configured through the Vite environment (process),
 * falling back to the default font CSS URL when no value is set.
 */
export function getViteBaseFontCssUrlFromProcess() {
  return process.env['VITE_BASE_FONT_CSS_URL'] ?? BASE_FONT_CSS_URL_DEFAULT;
}
