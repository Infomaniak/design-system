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
  it('should emit the named sizing value guard generated from the spacing tokens', async () => {
    const output: string = await buildTailwindCss([
      COLOR_TOKEN,
      createMockToken(['spacing', 'sm'], 'dimension', { value: 8, unit: 'px' }),
      createMockToken(['spacing', 'md'], 'dimension', { value: 12, unit: 'px' }),
      createMockToken(['spacing', 'lg'], 'dimension', { value: 16, unit: 'px' }),
    ]);

    expect(output).toContain(
      '@source not inline("{w,min-w,max-w,h,min-h,max-h,size}-{sm,md,lg}");',
    );
  });

  it('should not emit the named sizing value guard when the collection has no spacing token', async () => {
    const output: string = await buildTailwindCss([COLOR_TOKEN]);

    expect(output).not.toContain('@source not inline("{w,');
    expect(output).toContain('@source not inline("opacity-');
  });
});
