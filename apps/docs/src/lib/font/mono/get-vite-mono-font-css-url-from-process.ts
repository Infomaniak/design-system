import { MONO_FONT_CSS_URL_DEFAULT } from './mono-font-css-url-default.ts';

/**
 * Returns the monospace font CSS URL configured through the Vite environment,
 * falling back to the default font CSS URL when no value is set.
 */
export function getViteMonoFontCssUrlFromProcess() {
  return process.env['VITE_MONO_FONT_CSS_URL'] ?? MONO_FONT_CSS_URL_DEFAULT;
}
