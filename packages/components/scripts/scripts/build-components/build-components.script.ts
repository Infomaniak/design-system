import { statSync } from 'node:fs';
import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BuildConfig } from '../../../../../scripts/helpers/build/build-config/build-config.ts';
import { getEnvBuildConfig } from '../../../../../scripts/helpers/build/build-config/env/get-env-build-config.ts';
import { Logger } from '../../../../../scripts/helpers/log/logger.ts';
import { execCommandInherit } from '../../../../../scripts/helpers/misc/exec-command.ts';
import { runScript } from '../../../../../scripts/helpers/misc/run-script/run-script.ts';
import { generateWorkspaceNpmPackage } from '../../../../../scripts/helpers/npm/generate-workspace-npm-package/generate-workspace-npm-package.ts';

const ROOT_DIR: string = join(dirname(fileURLToPath(import.meta.url)), '../../..');

const WORKSPACE_ROOT_DIR: string = join(ROOT_DIR, '../..');

const OUTPUT_DIR: string = join(ROOT_DIR, 'dist');

const VENDORS_SOURCE_DIR: string = join(ROOT_DIR, 'src', 'vendors');

const VENDORS_OUTPUT_DIR: string = join(OUTPUT_DIR, 'vendors');

await runScript('build-components', async (logger: Logger): Promise<void> => {
  await rm(OUTPUT_DIR, { force: true, recursive: true });

  const buildConfig: BuildConfig = getEnvBuildConfig();

  await execCommandInherit(logger, 'yarn', ['run', 'build:manual']);

  // Copy custom-elements.json into dist so it's included in the published package
  await cp(join(ROOT_DIR, 'custom-elements.json'), join(OUTPUT_DIR, 'custom-elements.json'), {
    force: true,
  });

  // Ensure the triple-slash reference is present in dist public-api declaration so consumers
  // automatically load JSX types when importing the package.
  const distPublicApiDts = join(OUTPUT_DIR, 'public-api.d.ts');
  const publicApiContent = await readFile(distPublicApiDts, 'utf-8');
  const referenceDirective = '/// <reference path="./generated-jsx-types.d.ts" />';
  if (!publicApiContent.includes(referenceDirective)) {
    const augmentedContent = `${referenceDirective}\n${publicApiContent}`;
    await writeFile(distPublicApiDts, augmentedContent);
  }

  await generateWorkspaceNpmPackage({
    ...buildConfig,
    packageDirectory: ROOT_DIR,
    workspaceRootDirectory: WORKSPACE_ROOT_DIR,
    outputDirectory: OUTPUT_DIR,
    logger,
    // Strip ./dist/ and /dist/ prefixes from paths since files are now in the dist/ directory
    stripDistPaths: {
      patterns: ['./dist/', '/dist/'],
    },
  });

  await copyVendorsDeclarationFiles();

  await verifyBuiltArtifact();
});

/**
 * Ships the vendored packages' declaration files.
 *
 * `tsc` re-emits declarations only for compiled `.ts` inputs: the vendored `.d.ts` files are
 * declaration *inputs* and are silently dropped, while the emitted declarations of the sources
 * import the vendored modules — without this copy, consumers could not type-check the package.
 * Only declarations and licenses are copied: runtime files come from the vite build (bundled,
 * with rewritten import specifiers that must not be overwritten).
 */
async function copyVendorsDeclarationFiles(): Promise<void> {
  await cp(VENDORS_SOURCE_DIR, VENDORS_OUTPUT_DIR, {
    force: true,
    recursive: true,
    filter: (source: string): boolean => {
      return statSync(source).isDirectory() || /(\.d\.ts(\.map)?|LICENSE)$/.test(source);
    },
  });
}

/**
 * Guards the built artifact so a broken release cannot be shipped:
 *
 * 1. The vendored `@lit-labs/signals` memory-leak fix must reach the artifact. The bundler strips
 *    comments, so the functional markers are checked: the `.unregister(...)` call and the
 *    `register(...)` call carrying an unregister token. See
 *    `src/vendors/lit-labs-signals/README.md`.
 * 2. The published manifest must be installable by every package manager: no `patch:` protocol
 *    (npm cannot parse it, pnpm refuses it), no `@lit-labs/signals` dependency (vendored), no
 *    `patches` files entry.
 */
async function verifyBuiltArtifact(): Promise<void> {
  const signalWatcherContent: string = await readFile(
    join(VENDORS_OUTPUT_DIR, 'lit-labs-signals/lib/signal-watcher.js'),
    'utf-8',
  );

  if (!/\.unregister\([^()]+\)/.test(signalWatcherContent)) {
    throw new Error(
      'The @lit-labs/signals memory-leak fix is missing from the built artifact: no `.unregister(...)` call found in `vendors/lit-labs-signals/lib/signal-watcher.js`.',
    );
  }

  if (!/\.register\([^()]+,[^()]+,[^()]+\)/.test(signalWatcherContent)) {
    throw new Error(
      'The @lit-labs/signals memory-leak fix is missing from the built artifact: `FinalizationRegistry.register` is not called with an unregister token in `vendors/lit-labs-signals/lib/signal-watcher.js`.',
    );
  }

  // Throws if the vendored declarations were not shipped.
  await readFile(join(VENDORS_OUTPUT_DIR, 'lit-labs-signals/index.d.ts'), 'utf-8');

  const publishedPackageJson = JSON.parse(
    await readFile(join(OUTPUT_DIR, 'package.json'), 'utf-8'),
  ) as {
    readonly files?: readonly string[];
    readonly dependencies?: Readonly<Record<string, string>>;
  };

  if (
    Object.values(publishedPackageJson.dependencies ?? {}).some((version: string): boolean =>
      version.includes('patch:'),
    )
  ) {
    throw new Error(
      'The published manifest declares a `patch:` dependency, which npm and pnpm cannot install. Dependencies must be plain registry specs.',
    );
  }

  if (publishedPackageJson.dependencies?.['@lit-labs/signals'] !== undefined) {
    throw new Error(
      'The published manifest declares `@lit-labs/signals`: it is vendored in `src/vendors/lit-labs-signals/` and must not be a dependency.',
    );
  }

  if (publishedPackageJson.files?.includes('patches')) {
    throw new Error(
      'The published manifest ships a `patches` files entry: the patch lives in the vendored module, not in a patches directory.',
    );
  }
}
