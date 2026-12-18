import js from '@eslint/js';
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
      // Vendored upstream packages: verbatim bytes that must never be linted or reformatted
      // (see packages/components/src/vendors/lit-labs-signals/README.md).
      'packages/components/src/vendors/**',
    ],
  },
  {
    files: ['**/*.{js,jsx}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: globals.browser },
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
