import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * Ensures the generated sources of the components package exist.
 *
 * `src/custom-attributes-jsx.generated.ts` and `src/public-api.ts` are gitignored build-time
 * artifacts (see `generate-custom-attributes-jsx.ts` and `generate-public-api.ts`): they are
 * regenerated on install and build, but a checkout may legitimately miss them (fresh clone before
 * the first install, branch switch, manual deletion). This guard regenerates them on demand so the
 * entry points relying on them — `yarn test` through the vitest global setup, `yarn check` through
 * the `check:types` script — are self-healing.
 */

const TOOLING_DIR: string = dirname(fileURLToPath(import.meta.url));

const PACKAGE_DIR: string = join(TOOLING_DIR, '..');

const GENERATED_FILES: readonly string[] = [
  join(PACKAGE_DIR, 'src/custom-attributes-jsx.generated.ts'),
  join(PACKAGE_DIR, 'src/public-api.ts'),
];

/**
 * Generates the sources when any of them is missing, and reports whether all of them exist.
 *
 * Existing files are left untouched: keeping stale-but-present files is the accepted trade-off
 * (they are refreshed by the next install or build), so the common path stays instantaneous.
 *
 * @returns `true` when every generated source exists on completion.
 */
export function ensureGeneratedSources(): boolean {
  if (GENERATED_FILES.every((generatedFile: string): boolean => existsSync(generatedFile))) {
    return true;
  }

  try {
    execSync('yarn run generate:sources', { cwd: PACKAGE_DIR, stdio: 'inherit' });
  } catch {
    // The failure is already reported by the child process: fall through to the existence check.
  }

  return GENERATED_FILES.every((generatedFile: string): boolean => existsSync(generatedFile));
}

const isDirectlyExecuted: boolean =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectlyExecuted) {
  if (!ensureGeneratedSources()) {
    console.error('Failed to generate the components sources (see the logs above)');
    process.exitCode = 1;
  }
}
