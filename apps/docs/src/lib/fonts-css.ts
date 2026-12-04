import { loadRemoteCss } from '../helpers/load-remote-css.ts';
import { FONTS_CSS_URL_DEFAULT, FONTS_CSS_URL_MONO } from './font-css-url.ts';

/**
 * Pre-configured loader for the design system fonts CSS.
 * Uses VITE_FONTS_CSS_URL env variable or defaults to the dev storage endpoint.
 *
 * This replaces the static `@infomaniak-design-system/fonts` import so the
 * font source can be switched per environment (dev / preprod / prod storage).
 */
export const fontsCssUrl: string = import.meta.env.VITE_FONTS_CSS_URL ?? FONTS_CSS_URL_DEFAULT;

export function loadFontsCss(): Promise<void> {
  return loadRemoteCss(fontsCssUrl);
}

// MONO

export const fontsCssUrlMono: string =
  import.meta.env.VITE_FONTS_CSS_URL_MONO ?? FONTS_CSS_URL_MONO;

export function loadFontsCssMono(): Promise<void> {
  return loadRemoteCss(fontsCssUrlMono);
}
