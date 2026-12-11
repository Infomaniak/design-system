import { describe, expect, it } from 'vitest';

import { formatTags, iconDescription, normalizeTag, parseTags } from './tag-format.ts';

describe('normalizeTag', () => {
  it('lowercases and kebab-cases', () => {
    expect(normalizeTag('#Read Later!')).toBe('read-later');
  });
});

describe('parseTags', () => {
  it('parses hashtags, commas and markers', () => {
    expect(parseTags('@filled #info, help;#Info  #faq')).toEqual(['info', 'help', 'faq']);
  });

  it('keeps only hashtags with hashOnly', () => {
    expect(parseTags('Outline icon #info #help', true)).toEqual(['info', 'help']);
  });
});

describe('iconDescription', () => {
  it('formats outline and filled descriptions', () => {
    expect(formatTags(['info', 'help'])).toBe('#info #help');
    expect(iconDescription(['info', 'help'], 'outline')).toBe('#info #help');
    expect(iconDescription(['info', 'help'], 'filled')).toBe('@filled #info #help');
    expect(iconDescription([], 'filled')).toBe('@filled');
  });
});
