import { GENERATED_SUFFIX, type IconValidation, type InvalidReason } from './messages.ts';
import { suggestIconName } from './naming.ts';
import { formatTags } from './tag-format.ts';
import { initialTags } from './tags.ts';
import { isCanvasSize } from './tokens.ts';
import { detectVariants, type IconSource } from './variants.ts';

/** Components, ComponentSets, Frames and Groups are accepted as icon sources. */
export function isIconSource(node: SceneNode): node is IconSource {
  return (
    node.type === 'COMPONENT' ||
    node.type === 'COMPONENT_SET' ||
    node.type === 'FRAME' ||
    node.type === 'GROUP'
  );
}

/** Human-readable label of an icon source type, shown in the UI. */
export function sourceTypeLabel(node: SceneNode): string {
  switch (node.type) {
    case 'COMPONENT':
      return 'Component';
    case 'COMPONENT_SET':
      return 'ComponentSet';
    case 'FRAME':
      return 'Frame';
    case 'GROUP':
      return 'Groupe';
    default:
      return node.type;
  }
}

/** Check whether a component (or one of its descendants) declares any stroke. */
export function hasStrokesDeeply(node: SceneNode): boolean {
  if ('strokes' in node && node.strokes.length > 0) {
    return true;
  }
  if ('children' in node) {
    for (const child of node.children) {
      if (hasStrokesDeeply(child)) {
        return true;
      }
    }
  }
  return false;
}

export function isGenerated(name: string): boolean {
  return name.includes(GENERATED_SUFFIX);
}

function invalid(node: SceneNode, reason: InvalidReason, currentSize?: string): IconValidation {
  return {
    id: node.id,
    name: node.name,
    type: sourceTypeLabel(node),
    valid: false,
    reason,
    currentSize,
  };
}

/**
 * Validate a single icon source node (pure logic, no Figma API calls).
 * The node must be a Component, ComponentSet, Frame or Group:
 * - not already generated,
 * - every variant that generation will use (see `detectVariants`) must be
 *   exactly 24×24px, contain at least one child layer and some stroke.
 */
export function validateSingleIcon(node: IconSource): IconValidation {
  if (isGenerated(node.name)) {
    return invalid(node, 'already-generated');
  }

  const { outlined, filled } = detectVariants(node);
  if (!outlined) {
    return invalid(node, 'no-24x24-variant');
  }

  for (const variant of filled ? [outlined, filled] : [outlined]) {
    if (!isCanvasSize(variant)) {
      return invalid(node, 'not-24x24', renderSize(variant));
    }
    if (variant.children.length === 0) {
      return invalid(node, 'empty');
    }
    if (!hasStrokesDeeply(variant)) {
      return invalid(node, 'no-strokes');
    }
  }

  return { id: node.id, name: node.name, type: sourceTypeLabel(node), valid: true, reason: null };
}

/**
 * Validate a selected node and, when valid, attach the name and tags suggested
 * for the generated icons (editable in the UI).
 */
export function describeSelectedIcon(node: SceneNode): IconValidation {
  if (!isIconSource(node)) {
    return invalid(node, 'not-a-component');
  }
  const result = validateSingleIcon(node);
  if (!result.valid) {
    return result;
  }
  const description = 'description' in node ? node.description : '';
  return {
    ...result,
    suggestedName: suggestIconName(node.name),
    suggestedTags: formatTags(initialTags(node.name, description)),
  };
}

/** Validate a whole selection and return the summary expected by the UI. */
export function validateSelection(selection: readonly SceneNode[]): {
  readonly icons: IconValidation[];
  readonly validCount: number;
} {
  const icons = selection.map(describeSelectedIcon);
  const validCount = icons.filter((icon) => icon.valid).length;
  return { icons, validCount };
}

function renderSize(node: { readonly width: number; readonly height: number }): string {
  return `${Math.round(node.width)}×${Math.round(node.height)}`;
}
