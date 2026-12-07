import { describe, expect, it } from 'vitest';
import { ICON_DESCRIPTIONS, iconDescriptionsFromMetadataModules } from './icon-descriptions.ts';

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
});
