import { describe, expect, it } from 'vitest';

import { TAGS_MAX, TAGS_MIN } from './tag-format.ts';
import { initialTags, lucideCategories, lucideTags, suggestTags, unpackIndex } from './tags.ts';

describe('unpackIndex', () => {
  it('maps base-36 indexes to the vocabulary', () => {
    const index = unpackIndex(
      'zero|one|two|three|four|five|six|seven|eight|nine|ten',
      'a:1,a;b:;c',
    );
    expect(index.get('a')).toEqual(['one', 'ten']);
    expect(index.get('b')).toEqual([]);
    expect(index.has('c')).toBe(false);
  });
});

describe('Lucide data', () => {
  it('exposes tags and categories of Lucide icons', () => {
    expect(lucideTags('alarm-clock')).toContain('morning');
    expect(lucideCategories('alarm-clock').length).toBeGreaterThan(0);
  });

  it('returns no data for unknown or inherited names', () => {
    expect(lucideTags('not-a-lucide-icon')).toEqual([]);
    expect(lucideTags('constructor')).toEqual([]);
  });
});

describe('suggestTags', () => {
  it('suggests between the minimum and maximum number of tags for a Lucide icon', () => {
    const tags = suggestTags('alarm-clock-check');
    expect(tags.length).toBeGreaterThanOrEqual(TAGS_MIN);
    expect(tags.length).toBeLessThanOrEqual(TAGS_MAX);
  });

  it('never uses the words of the name as tags', () => {
    const tags = suggestTags('alarm-clock-check');
    expect(tags).not.toContain('alarm');
    expect(tags).not.toContain('clock');
    expect(tags).not.toContain('check');
  });

  it('keeps the seed tags first', () => {
    expect(suggestTags('info', ['company', 'brand']).slice(0, 2)).toEqual(['company', 'brand']);
  });

  it('uses the synonyms dictionary for non-Lucide names', () => {
    expect(suggestTags('custom-trash')).toContain('delete');
  });
});

describe('initialTags', () => {
  it('keeps existing hashtags when there are enough', () => {
    const description = '#a1 #b1 #c1 #d1 #e1 #f1 #g1 #h1 #i1 #j1';
    expect(initialTags('eye', description)).toHaveLength(10);
  });

  it('excludes the words of the suggested name (eye-off → eye-slash)', () => {
    const tags = initialTags('eye-off', '');
    expect(tags).not.toContain('slash');
    expect(tags).not.toContain('eye');
  });
});
