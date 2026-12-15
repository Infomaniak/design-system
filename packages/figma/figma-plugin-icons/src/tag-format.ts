/*
 * Icon descriptions (tags), same format as the reference icons:
 *   outline icons: "#info #information #help ..."
 *   filled icons:  "@filled #info #information #help ..."
 * Kept free of the Lucide data so the UI bundle stays small.
 */

/** Recommended number of tags per icon. */
export const TAGS_MIN = 10;
export const TAGS_MAX = 12;

/** Marker prepended to the description of Filled icons. */
export const FILLED_TAG = '@filled';

export type IconStyleKind = 'outline' | 'filled';

export function normalizeTag(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Parse tags from free text: `"#a #b"`, `"a, b"`, `"@filled #a"` → `['a', 'b']`.
 * Markers starting with `@` are ignored. With `hashOnly`, only `#tags` are kept.
 */
export function parseTags(text: string, hashOnly = false): string[] {
  const tags = text
    .split(/[\s,;]+/)
    .filter((token) => token && !token.startsWith('@') && (!hashOnly || token.startsWith('#')))
    .map(normalizeTag)
    .filter((tag) => tag.length > 0);
  return [...new Set(tags)];
}

export function formatTags(tags: readonly string[]): string {
  return tags.map((tag) => `#${tag}`).join(' ');
}

/** Description of a generated icon: `#a #b` (outline) or `@filled #a #b` (filled). */
export function iconDescription(tags: readonly string[], kind: IconStyleKind): string {
  const formatted = formatTags(tags);
  return kind === 'filled' ? `${FILLED_TAG} ${formatted}`.trim() : formatted;
}
