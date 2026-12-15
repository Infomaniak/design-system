import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Logger } from '../../../../../../../../../scripts/helpers/log/logger.ts';
import { DesignTokensCollection } from '../../../../../../shared/dtcg/resolver/design-tokens-collection.ts';
import type { GenericDesignTokensCollectionToken } from '../../../../../../shared/dtcg/resolver/token/design-tokens-collection-token.ts';
import { T2_DIRECTORY_NAME } from '../../../constants/design-token-tiers.ts';
import { buildTailwindTokens } from './build-tailwind-tokens.ts';

function createMockToken(
  name: string[],
  type: string,
  value: unknown,
): GenericDesignTokensCollectionToken {
  return {
    files: [`/tokens/${T2_DIRECTORY_NAME}/mock.tokens.json`],
    name,
    type,
    value,
    description: `${name.join('.')} mock token`,
  } as GenericDesignTokensCollectionToken;
}

const COLOR_TOKEN: GenericDesignTokensCollectionToken = createMockToken(
  ['color', 'background', 'base'],
  'color',
  { hex: '#f4364f', components: [0.956, 0.211, 0.309], colorSpace: 'srgb' },
);

async function buildTailwindCss(
  tokens: readonly GenericDesignTokensCollectionToken[],
): Promise<string> {
  const outputDirectory: string = await mkdtemp(join(tmpdir(), 'build-tailwind-tokens-'));
  const componentsSourceDirectory: string = await mkdtemp(
    join(tmpdir(), 'build-tailwind-components-'),
  );

  try {
    await buildTailwindTokens({
      baseCollection: new DesignTokensCollection([...tokens]),
      componentsSourceDirectory,
      outputDirectory,
      logger: Logger.never(),
    });

    return await readFile(join(outputDirectory, 'web', 'tailwind.css'), 'utf8');
  } finally {
    await rm(outputDirectory, { force: true, recursive: true });
    await rm(componentsSourceDirectory, { force: true, recursive: true });
  }
}

describe('buildTailwindTokens', () => {
  it('should emit the named sizing value guards generated from the spacing tokens', async () => {
    const output: string = await buildTailwindCss([
      COLOR_TOKEN,
      createMockToken(['spacing', 'sm'], 'dimension', { value: 8, unit: 'px' }),
      createMockToken(['spacing', 'md'], 'dimension', { value: 12, unit: 'px' }),
      createMockToken(['spacing', 'lg'], 'dimension', { value: 16, unit: 'px' }),
    ]);

    expect(output).toContain('@source not inline("{w,min-w,h,min-h,size}-{sm,md,lg}");');
    expect(output).toContain('@source not inline("{max-w,max-h}-{sm,md,lg}");');

    // no `spacing.none` token: the built-in `max-w-none`/`max-h-none` static utilities
    // are not shadowed, no theme key is needed
    expect(output).not.toContain('--max-width-none');
    expect(output).not.toContain('--max-height-none');
  });

  it('should keep the `spacing.none` key out of the max sizing guards and bind the matching theme keys', async () => {
    const output: string = await buildTailwindCss([
      COLOR_TOKEN,
      createMockToken(['spacing', 'none'], 'dimension', { value: 0, unit: 'px' }),
      createMockToken(['spacing', 'sm'], 'dimension', { value: 8, unit: 'px' }),
      createMockToken(['spacing', 'md'], 'dimension', { value: 12, unit: 'px' }),
    ]);

    // `max-w-none`/`max-h-none` are built-in static utilities (`max-width: none` /
    // `max-height: none`): the `none` key must not be guarded for the max sizing
    // prefixes, and the theme keys must keep the functional fallback
    // (`--max-width-*` → `--spacing-*`) from shadowing the statics with zero
    expect(output).toContain('@source not inline("{w,min-w,h,min-h,size}-{none,sm,md}");');
    expect(output).toContain('@source not inline("{max-w,max-h}-{sm,md}");');

    const themeBlock: string = /@theme \{([\s\S]*?)\n\}/.exec(output)?.[1] ?? '';
    const themeInlineBlock: string = /@theme inline \{([\s\S]*?)\n\}/.exec(output)?.[1] ?? '';

    expect(themeBlock).toContain('--max-width-none: none;');
    expect(themeBlock).toContain('--max-height-none: none;');
    expect(themeInlineBlock).not.toContain('--max-width-none');
    expect(themeInlineBlock).not.toContain('--max-height-none');
  });

  it('should not emit the max sizing value guard when the spacing scale only contains `none`', async () => {
    const output: string = await buildTailwindCss([
      COLOR_TOKEN,
      createMockToken(['spacing', 'none'], 'dimension', { value: 0, unit: 'px' }),
    ]);

    expect(output).toContain('@source not inline("{w,min-w,h,min-h,size}-{none}");');
    expect(output).not.toContain('@source not inline("{max-w,');

    // the built-in statics are still kept out of the functional fallback's way
    expect(output).toContain('--max-width-none: none;');
    expect(output).toContain('--max-height-none: none;');
  });

  it('should not emit the named sizing value guards when the collection has no spacing token', async () => {
    const output: string = await buildTailwindCss([COLOR_TOKEN]);

    expect(output).not.toContain('@source not inline("{w,');
    expect(output).not.toContain('@source not inline("{max-w,');
    expect(output).toContain('@source not inline("opacity-');
  });
});
