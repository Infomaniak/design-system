import type { StorybookConfig } from '@storybook/web-components-vite';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { type InlineConfig, mergeConfig } from 'vite';
import { viteTc39DecoratorsPlugin } from '../../../plugins/vite-tc39-decorators-plugin.ts';
import { getViteBaseFontCssUrlFromProcess } from '../src/lib/font/base/get-vite-base-font-css-url-from-process.ts';
import { getViteMonoFontCssUrlFromProcess } from '../src/lib/font/mono/get-vite-mono-font-css-url-from-process.ts';
import { webComponentAutoReload } from './vite-web-component-autoreload.ts';

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that use Yarn PnP or are set up within a monorepo.
 */
function getAbsolutePath(value: string) {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

const config: StorybookConfig = {
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    '../../../packages/components/src/**/*.mdx',
    '../../../packages/components/src/**/*.stories.ts',
  ],
  addons: [
    getAbsolutePath('@storybook/addon-vitest'),
    getAbsolutePath('@storybook/addon-a11y'),
    getAbsolutePath('@storybook/addon-docs'),
    getAbsolutePath('@storybook/addon-onboarding'),
  ],
  framework: getAbsolutePath('@storybook/web-components-vite'),
  /**
   * Serves `public/` (Playground build output, DESIGN.md, …) in the dev
   * server. In production builds Vite's `publicDir` already copies it, and
   * Storybook's static copy of the same files is idempotent.
   */
  staticDirs: ['../public'],
  viteFinal: (config: InlineConfig): InlineConfig => {
    return mergeConfig(config, {
      envDir: '../..', // use .env in the repo root,
      plugins: [webComponentAutoReload(), viteTc39DecoratorsPlugin()],
    });
  },
  /**
   * Injects the remote font stylesheets into the manager head.
   *
   * Resolved here at build time because `manager-head.html` cannot see
   * VITE_* env vars (they are only replaced in the Vite-built preview), which
   * previously forced a hardcoded URL in the HTML.
   */
  managerHead: (head: string): string => {
    return `${head}<link rel="stylesheet" href="${getViteBaseFontCssUrlFromProcess()}"><link rel="stylesheet" href="${getViteMonoFontCssUrlFromProcess()}">`;
  },
};
export default config;
