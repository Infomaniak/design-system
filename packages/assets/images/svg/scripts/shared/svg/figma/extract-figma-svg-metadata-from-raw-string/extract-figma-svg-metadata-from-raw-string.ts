import type { FigmaSvgMetadata } from '../figma-svg-metadata.ts';

const TAG_SYMBOL = '#';
const CATEGORY_SYMBOL = '@';
const ALIAS_SYMBOL = '!';

const FLAGGED = new RegExp(
  `(?:^|\\s+)(${[TAG_SYMBOL, CATEGORY_SYMBOL, ALIAS_SYMBOL].join('|')})(\\S+)`,
  'g',
);

export function extractFigmaSvgMetadataFromRawString(input: string): FigmaSvgMetadata {
  let descriptionIndex: number = 0;
  const tags: string[] = [];
  const categories: string[] = [];
  const aliases: string[] = [];

  FLAGGED.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = FLAGGED.exec(input)) !== null) {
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
    description: input.slice(0, descriptionIndex).trim(),
    tags,
    categories,
    aliases,
  };
}
