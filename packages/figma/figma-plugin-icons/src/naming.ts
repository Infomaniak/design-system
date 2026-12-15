/** Prefix of every generated icon name (`esds/icon/<name>`). */
export const ICON_NAME_PREFIX = 'esds/icon/';

/** Suffix of the dev Filled component name (`esds/icon/<name>-filled`). */
export const DEV_FILLED_SUFFIX = '-filled';

const NAME_ASPECTS: readonly string[] = [
  'dashed',
  'dotted',
  'stacked',
  'slash',
  'thick',
  'thin',
  'bend',
  'big',
  'small',
  'round',
  'open',
  'filled',
];
const NAME_DIRECTIONS_V: readonly string[] = ['up', 'down'];
const NAME_DIRECTIONS_H: readonly string[] = ['left', 'right'];
const NAME_DIRECTIONS: readonly string[] = [
  ...NAME_DIRECTIONS_V,
  ...NAME_DIRECTIONS_H,
  'clockwise',
  'counter-clockwise',
];
const NAME_TOKEN_MAP: Readonly<Record<string, string>> = {
  off: 'slash',
  x: 'cross',
  cw: 'clockwise',
  ccw: 'counter-clockwise',
  anticlockwise: 'counter-clockwise',
  counterclockwise: 'counter-clockwise',
};

/**
 * Clean a source layer name, before applying the naming convention vocabulary
 * (e.g. `lucide/EyeOff (copy)` → `eye-off`). Used to look up Lucide tags.
 *
 * - keeps only the last `/` segment,
 * - drops anything between brackets/parentheses (e.g. `[generated]`),
 * - removes accents, lowercases and converts to kebab-case,
 * - drops style suffixes (the style is the `filled` property / `-filled` dev name)
 *   and a redundant `icon` prefix/suffix (already in `esds/icon/`).
 */
export function baseIconName(raw: string): string {
  let name = raw.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ');
  const parts = name
    .split('/')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  name = parts.at(-1) ?? '';
  name = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  name = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2');
  name = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  name = name.replace(/-(filled|fill|solid|outlined|outline|line|stroke|regular)$/, '');
  return name.replace(/^icons?-|-icons?$/g, '');
}

/**
 * Suggest an icon name following the convention `object-aspect-direction-element…`
 * (e.g. `file-dashed`, `heart-slash`, `arrow-bend-up-right`, `circle-minus`).
 *
 * On top of `baseIconName`:
 * - convention vocabulary: `off` → `slash`, `x` → `cross`, `cw` → `clockwise`,
 *   `ccw` / `anticlockwise` → `counter-clockwise`,
 * - aspect before direction (`arrow-up-dashed` → `arrow-dashed-up`),
 * - vertical before horizontal (`arrow-right-up` → `arrow-up-right`).
 */
export function suggestIconName(raw: string): string {
  const base = baseIconName(raw).replace(
    /(^|-)(anti|counter)-clockwise(?=-|$)/g,
    '$1counterclockwise',
  );

  const tokens = base
    .split('-')
    .filter((token) => token.length > 0)
    .map((token) => (Object.hasOwn(NAME_TOKEN_MAP, token) ? NAME_TOKEN_MAP[token] : token));

  // Aspect before direction: move the aspects following a run of directions in front of it.
  for (let index = 0; index < tokens.length; index++) {
    if (!NAME_DIRECTIONS.includes(tokens[index])) {
      continue;
    }
    const start = index;
    while (index < tokens.length && NAME_DIRECTIONS.includes(tokens[index])) {
      index++;
    }
    const directionsEnd = index;
    while (index < tokens.length && NAME_ASPECTS.includes(tokens[index])) {
      index++;
    }
    if (index > directionsEnd) {
      const directions = tokens.slice(start, directionsEnd);
      const aspects = tokens.slice(directionsEnd, index);
      tokens.splice(start, index - start, ...aspects, ...directions);
    }
    index--;
  }

  // Vertical before horizontal.
  for (let index = 0; index + 1 < tokens.length; index++) {
    if (
      NAME_DIRECTIONS_H.includes(tokens[index]) &&
      NAME_DIRECTIONS_V.includes(tokens[index + 1])
    ) {
      [tokens[index], tokens[index + 1]] = [tokens[index + 1], tokens[index]];
      index++;
    }
  }

  return tokens.join('-');
}

/** Remarks shown in the UI for a name: things the suggestion cannot fix by itself. */
export function iconNameRemarks(name: string): string[] {
  const remarks: string[] = [];
  if (/(^|-)\d+(-|$)/.test(name)) {
    remarks.push(
      'Les chiffres ne font pas partie de la convention : décris plutôt l’aspect (ex. trash-lines).',
    );
  }
  return remarks;
}

/** Clean a name typed in the UI: strip the prefix if retyped, trim, no leading/trailing slash. */
export function cleanTypedName(typed: string): string {
  let name = typed.trim();
  if (name.toLowerCase().startsWith(ICON_NAME_PREFIX)) {
    name = name.slice(ICON_NAME_PREFIX.length);
  }
  return name.replace(/^\/+|\/+$/g, '').trim();
}

/**
 * Final name of a generated icon: the name typed in the UI when there is one,
 * otherwise the suggestion derived from the source layer name.
 */
export function finalIconName(sourceName: string, typed?: string): string {
  const name = (typed ? cleanTypedName(typed) : '') || suggestIconName(sourceName) || 'icon';
  return `${ICON_NAME_PREFIX}${name}`;
}
