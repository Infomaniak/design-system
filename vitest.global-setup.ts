import { ensureGeneratedSources } from './packages/components/tooling/ensure-generated-sources.ts';

/**
 * Global vitest setup.
 *
 * The components package relies on generated sources (`src/public-api.ts` and
 * `src/custom-attributes-jsx.generated.ts`) that are gitignored and normally created on install
 * and build. They may still be missing on a checkout that skipped those steps (e.g. a pull that
 * deleted the previously tracked files), so this setup regenerates them when needed before the
 * test run.
 */
export default function globalSetup(): void {
  if (!ensureGeneratedSources()) {
    console.warn(
      'The generated components sources are missing: the type-level assertions on the custom attributes may not reflect the current sources',
    );
  }
}
