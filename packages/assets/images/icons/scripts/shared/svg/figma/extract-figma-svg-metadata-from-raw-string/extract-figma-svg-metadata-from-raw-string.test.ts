import { describe, expect, test } from 'vitest';
import { extractFigmaSvgMetadataFromRawString } from './extract-figma-svg-metadata-from-raw-string.ts';

describe('extract-figma-svg-metadata-from-raw-string', () => {
  test('extracts tags', () => {
    expect(extractFigmaSvgMetadataFromRawString('#house #home #main')).toEqual({
      description: '',
      tags: ['house', 'home', 'main'],
      categories: [],
      aliases: [],
    });
  });

  test('extracts categories', () => {
    expect(extractFigmaSvgMetadataFromRawString('@kdrive @knote')).toEqual({
      description: '',
      tags: [],
      categories: ['kdrive', 'knote'],
      aliases: [],
    });
  });

  test('extracts aliases', () => {
    expect(extractFigmaSvgMetadataFromRawString('!dots-six')).toEqual({
      description: '',
      tags: [],
      categories: [],
      aliases: ['dots-six'],
    });
  });

  test('extracts mixed flagged tokens', () => {
    expect(extractFigmaSvgMetadataFromRawString('#house @kdrive !home')).toEqual({
      description: '',
      tags: ['house'],
      categories: ['kdrive'],
      aliases: ['home'],
    });
  });

  test('keeps the free text following the tokens as description', () => {
    expect(extractFigmaSvgMetadataFromRawString('#deal @kdrive A handshake icon')).toEqual({
      description: 'A handshake icon',
      tags: ['deal'],
      categories: ['kdrive'],
      aliases: [],
    });
  });

  test('returns the whole input as description when there is no metadata', () => {
    expect(extractFigmaSvgMetadataFromRawString('A handshake icon')).toEqual({
      description: 'A handshake icon',
      tags: [],
      categories: [],
      aliases: [],
    });
  });

  test('returns empty metadata for an empty input', () => {
    expect(extractFigmaSvgMetadataFromRawString('')).toEqual({
      description: '',
      tags: [],
      categories: [],
      aliases: [],
    });
  });

  test('does not treat symbols inside words as metadata', () => {
    expect(extractFigmaSvgMetadataFromRawString('Pre#tag')).toEqual({
      description: 'Pre#tag',
      tags: [],
      categories: [],
      aliases: [],
    });
  });

  test('trims whitespace following the tokens out of the description', () => {
    expect(extractFigmaSvgMetadataFromRawString('#house   Icon of a house')).toEqual({
      description: 'Icon of a house',
      tags: ['house'],
      categories: [],
      aliases: [],
    });
  });

  test('drops any text preceding or between the tokens', () => {
    expect(
      extractFigmaSvgMetadataFromRawString('Lost before #tag between @cat Kept after'),
    ).toEqual({
      description: 'Kept after',
      tags: ['tag'],
      categories: ['cat'],
      aliases: [],
    });
  });
});
