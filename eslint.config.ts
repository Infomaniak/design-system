import js from '@eslint/js';
import storybook from 'eslint-plugin-storybook';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  {
    ignores: [
      '**/dist/**',
      '**/coverage/**',
      '**/public/playground/**',
      '**/storybook-static/**',
      '**/.idea/**',
      '**/.yarn/**',
      '**/.git/**',
      '**/.svn/**',
      '**/.hg/**',
      '**/node_modules/**',
      '**/playwright-vr-report/**',
      '**/playwright-e2e-report/**',
      '**/playwright-vr-results.json',
      '**/playwright-vr-results-metadata.json',
      '**/__screenshots__/**',
    ],
  },
  {
    files: ['**/*.{js,jsx}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: globals.browser },
  },
  {
    // The plugin ships rule typings based on legacy ESLint types, so the
    // array needs this cast to satisfy ESLint 10's config element types.
    extends: [...storybook.configs['flat/csf']] as never[],
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
    },
  },
]);
