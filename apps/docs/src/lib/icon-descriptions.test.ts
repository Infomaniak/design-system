import { glob } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  getIconDescription,
  ICON_DESCRIPTIONS,
  ICON_DESCRIPTIONS_PREFIX,
  iconDescriptionsFromMetadataModules,
  METADATA_MODULES_COUNT,
} from './icon-descriptions.ts';

describe('iconDescriptionsFromMetadataModules', () => {
  it('extracts icon names and keeps non-empty descriptions', () => {
    expect(
      iconDescriptionsFromMetadataModules({
        'x/monotone/figma/house.metadata.json': { description: 'An icon representing a house' },
      }),
    ).toEqual({ house: 'An icon representing a house' });
  });

  it('excludes missing or empty descriptions', () => {
    expect(
      iconDescriptionsFromMetadataModules({
        'x/monotone/figma/home.metadata.json': {},
        'x/monotone/figma/dots.metadata.json': { description: '' },
      }),
    ).toEqual({});
  });
});

describe('ICON_DESCRIPTIONS', () => {
  it('resolves the committed metadata files and only holds non-empty descriptions', () => {
    expect(
      Object.values(ICON_DESCRIPTIONS).every(
        (value: string): boolean => typeof value === 'string' && value !== '',
      ),
    ).toBe(true);
  });

  it('matches the number of committed metadata files', async () => {
    /*
      NOTE:
        `new URL(relative, import.meta.url)` must NOT be used here: the global `URL` comes
        from the happy-dom test environment, which mis-resolves relative URLs against
        `file:` bases. `fileURLToPath` on the raw string is safe (same pattern as
        `vitest.config.ts`).
    */
    const testDirectory: string = dirname(fileURLToPath(import.meta.url));
    const assetsSvgDirectory: string = join(
      testDirectory,
      '../../../../packages/assets/images/icons/assets/svg/',
    );

    const files: string[] = [];
    for await (const entry of glob('figma/*.metadata.json', { cwd: assetsSvgDirectory })) {
      files.push(entry);
    }

    expect(files.length).toBeGreaterThan(0);
    expect(METADATA_MODULES_COUNT).toBe(files.length);
  });
});

describe('getIconDescription', () => {
  const descriptions: Record<string, string> = {
    handshake: 'An icon representing a handshake',
  };

  it('returns the description for the owned prefix', () => {
    expect(getIconDescription(ICON_DESCRIPTIONS_PREFIX, 'handshake', descriptions)).toBe(
      'An icon representing a handshake',
    );
  });

  it('returns no description for a shared icon name from another collection', () => {
    expect(getIconDescription('esds-legacy-global', 'handshake', descriptions)).toBeUndefined();
  });
});
