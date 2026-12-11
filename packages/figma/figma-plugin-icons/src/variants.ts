import { isCanvasSize } from './tokens.ts';

/**
 * Accepted icon sources: Components, ComponentSets, and plain Frames/Groups
 * (e.g. an icon inserted by the Lucide plugin). A Frame/Group source is never
 * modified: only the generated icons are components.
 */
export type IconSource = ComponentNode | ComponentSetNode | FrameNode | GroupNode;

/** A 24×24px node whose children are the layers of one icon style. */
export type IconGlyphSource = ComponentNode | FrameNode | GroupNode;

export interface IconVariants {
  readonly outlined: IconGlyphSource | null;
  readonly filled: ComponentNode | null;
}

function isFilledVariantName(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes('filled=true') ||
    lower.includes('filled=yes') ||
    (lower.includes('filled') && !lower.includes('false') && !lower.includes('no'))
  );
}

function isOutlinedVariantName(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes('filled=false') ||
    lower.includes('filled=no') ||
    lower.includes('outlined') ||
    lower.includes('outline')
  );
}

/**
 * Detect the Outlined and Filled sources to use for generation.
 *
 * - A plain Component, Frame or Group is used directly as the Outlined source.
 * - A ComponentSet's variants are detected by name (`Filled=true`, `filled=yes`,
 *   `Outlined`, `Outline`, ...). Candidates must match the full canvas size
 *   (24×24px). Filled takes priority when a name matches both.
 * - When no Outlined variant is found, the first canvas-size component is used
 *   as fallback (matches legacy behavior).
 *
 * Without a Filled source, Filled versions are derived from the Outlined one.
 */
export function detectVariants(source: IconSource): IconVariants {
  if (source.type !== 'COMPONENT_SET') {
    return { outlined: source, filled: null };
  }

  let outlined: ComponentNode | null = null;
  let filled: ComponentNode | null = null;

  for (const child of source.children) {
    if (child.type !== 'COMPONENT' || !isCanvasSize(child)) {
      continue;
    }
    if (isFilledVariantName(child.name) && filled === null) {
      filled = child;
    } else if (isOutlinedVariantName(child.name) && outlined === null) {
      outlined = child;
    }
  }

  if (outlined === null) {
    for (const child of source.children) {
      if (child.type === 'COMPONENT' && isCanvasSize(child)) {
        outlined = child;
        break;
      }
    }
  }

  return { outlined, filled };
}
