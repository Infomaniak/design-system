import type { FigmaSvgMetadata } from '../figma-svg-metadata.ts';

const TAG_SYMBOL = '#';
const CATEGORY_SYMBOL = '@';
const ALIAS_SYMBOL = '!';

const TOKENS_REGEXP = new RegExp(
  `(?:^|\\s+)(${[TAG_SYMBOL, CATEGORY_SYMBOL, ALIAS_SYMBOL].join('|')})(\\S+)`,
  'g',
);

/**
 * Extracts the SVG metadata (tags, categories, aliases and description) from a raw Figma
 * component description.
 *
 * The metadata tokens (`#tag`, `@category`, `!alias`) MUST all come before the description:
 * the description is everything written after the last token, and anything written before the
 * first token or between tokens is dropped.
 */
export function extractFigmaSvgMetadataFromRawString(input: string): FigmaSvgMetadata {
  let descriptionIndex: number = 0;
  const tags: string[] = [];
  const categories: string[] = [];
  const aliases: string[] = [];

  TOKENS_REGEXP.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKENS_REGEXP.exec(input)) !== null) {
    const [all, symbol, value] = match;

    descriptionIndex = Math.max(descriptionIndex, match.index + all.length);

    if (symbol === TAG_SYMBOL) {
      tags.push(value);
    } else if (symbol === CATEGORY_SYMBOL) {
      categories.push(value);
    } else if (symbol === ALIAS_SYMBOL) {
      aliases.push(value);
    }
  }

  return {
    description: input.slice(descriptionIndex).trim(),
    tags,
    categories,
    aliases,
  };
}
