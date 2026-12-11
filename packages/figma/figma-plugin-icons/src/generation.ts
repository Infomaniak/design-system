import {
  AUTO_FILLED_MIN_SUBPATH_SIZE,
  buildFilledGlyph,
  removeTinyVectorSubpaths,
} from './auto-filled.ts';
import { createDevFilled, createDevOutline } from './dev-icons.ts';
import type { GenerationOptions } from './generation-options.ts';
import { DEV_FILLED_SUFFIX, finalIconName } from './naming.ts';
import { detachInstances } from './shapes.ts';
import { iconDescription, parseTags } from './tag-format.ts';
import { initialTags } from './tags.ts';
import {
  CANVAS_SIZE,
  ICON_COLORS,
  ICON_SIZES,
  type IconSize,
  type StrokeConfig,
} from './tokens.ts';
import { isIconSource, validateSingleIcon } from './validation.ts';
import { detectVariants, type IconGlyphSource, type IconSource } from './variants.ts';

/** Layout of generated ComponentSets: one row per style, sizes left → right. */
const SET_PADDING = 20;
const SET_GAP = 54;
const SET_ROW_GAP = 32;
/** Dashed purple border of Figma component sets. */
const SET_BORDER_COLOR = { r: 151 / 255, g: 71 / 255, b: 1 } as const;

/** Horizontal space between the source and the generated icons. */
const PLACEMENT_GAP = 48;

/** Width of exactly one row of sizes, so each style wraps on its own row. */
const COMPONENT_SET_WIDTH =
  SET_PADDING * 2 +
  (ICON_SIZES.length - 1) * SET_GAP +
  ICON_SIZES.reduce((total, size) => total + size, 0);

/**
 * Glyph style of a designer variant:
 * - Outlined: strokes vectorized,
 * - Filled: drawn from the manual Filled variant of the source ComponentSet,
 * - AutoFilled: derived from the Outlined source (see `buildFilledGlyph`).
 */
type VariantStyle = 'Outlined' | 'Filled' | 'AutoFilled';

export interface ProgressUpdate {
  readonly step: number;
  readonly total: number;
  readonly message: string;
}

export interface GenerateOptions {
  readonly strokeConfig: StrokeConfig;
  readonly generation: GenerationOptions;
  readonly onProgress: (update: ProgressUpdate) => void;
  /** Called between steps so the UI can be served (e.g. to process a cancel request). */
  readonly yieldToUi?: () => Promise<void>;
}

/**
 * Generate the versions enabled in `options.generation` for one icon source,
 * placed to the right of the source (which is never modified):
 * - designer: a ComponentSet `esds/icon/<name>` 16 → 40px, Outline row and/or
 *   Filled row (from the manual Filled variant, or derived automatically),
 * - dev: 24px components `esds/icon/<name>` / `esds/icon/<name>-filled` with
 *   live strokes (the Filled one reuses the authored Filled glyph when the
 *   source provides one).
 *
 * Returns the created nodes.
 */
export async function generateIconSet(
  source: IconSource,
  options: GenerateOptions & { readonly index: number; readonly total: number },
): Promise<SceneNode[]> {
  const { outlined, filled } = detectVariants(source);
  if (!outlined) {
    throw new Error(`Aucun variant de ${CANVAS_SIZE}px de large trouvé pour "${source.name}"`);
  }

  const { generation, strokeConfig } = options;
  const iconName = finalIconName(source.name, generation.names[source.id]);
  const typedTags = generation.tags[source.id];
  const sourceDescription = 'description' in source ? source.description : '';
  const tags =
    typedTags === undefined ? initialTags(source.name, sourceDescription) : parseTags(typedTags);
  const outlineDescription = iconDescription(tags, 'outline');
  const filledDescription = iconDescription(tags, 'filled');

  const designerStyles: VariantStyle[] = [];
  if (generation.designerOutline) {
    designerStyles.push('Outlined');
  }
  if (generation.designerFilled) {
    designerStyles.push(filled ? 'Filled' : 'AutoFilled');
  }
  const devSteps = (generation.devOutline ? 1 : 0) + (generation.devFilled ? 1 : 0);
  const totalSteps = Math.max(1, designerStyles.length * ICON_SIZES.length + devSteps);
  let currentStep = 0;
  const prefix = options.total > 1 ? `Icône ${options.index}/${options.total} - ` : '';
  const progress = async (message: string, advance = true): Promise<void> => {
    if (advance) {
      currentStep++;
    }
    options.onProgress({ step: currentStep, total: totalSteps, message: `${prefix}${message}` });
    await options.yieldToUi?.();
  };

  // The generated nodes are created on the current page, while the source may
  // sit anywhere (e.g. inside a translated frame): placement must use the
  // source's page-space (absolute) bounds, not its parent-relative x/y.
  const sourceBounds = source.absoluteBoundingBox;
  if (!sourceBounds) {
    throw new Error(`Impossible de lire la position de "${source.name}"`);
  }
  let nextX = sourceBounds.x + sourceBounds.width + PLACEMENT_GAP;
  const placeNext = (node: SceneNode, width: number): void => {
    node.x = nextX;
    node.y = sourceBounds.y;
    nextX += width + PLACEMENT_GAP;
  };
  const created: SceneNode[] = [];

  // Designer: ComponentSet, Outline row (16 → 40) then Filled row (16 → 40).
  const components: ComponentNode[] = [];
  for (const style of designerStyles) {
    const styleLabel = style === 'Outlined' ? 'Outline' : 'Filled';
    const glyphSource = style === 'Filled' && filled ? filled : outlined;
    for (const size of ICON_SIZES) {
      await progress(`Designer / ${styleLabel} ${size}px...`);
      try {
        const variant = createScaledVariant(glyphSource, size, style, strokeConfig);
        variant.description = style === 'Outlined' ? outlineDescription : filledDescription;
        components.push(variant);
      } catch (error) {
        log(
          `Impossible de créer la variante ${styleLabel} pour la taille ${size}: ${describeError(error)}`,
        );
      }
    }
  }

  if (components.length > 0) {
    await progress('Designer - assemblage...', false);
    const componentSet = createComponentSet(components, iconName);
    componentSet.description = generation.designerOutline ? outlineDescription : filledDescription;
    placeNext(componentSet, componentSet.width);
    created.push(componentSet);
  }

  // Dev: single 24px components with live strokes.
  const devStrokeWeight = strokeConfig[CANVAS_SIZE];
  if (generation.devOutline) {
    await progress('Dev / Outline...');
    try {
      const devOutline = createDevOutline(outlined, iconName, outlineDescription, devStrokeWeight);
      placeNext(devOutline, CANVAS_SIZE);
      created.push(devOutline);
    } catch (error) {
      log(`Impossible de créer la version dev Outline: ${describeError(error)}`);
    }
  }
  if (generation.devFilled) {
    await progress('Dev / Filled...');
    try {
      let devFilled: ComponentNode;
      if (filled !== null) {
        // Authored Filled variant: reuse the same 24px glyph as the designer
        // Filled row, so the designer and dev Filled versions stay identical.
        devFilled = createScaledVariant(filled, CANVAS_SIZE, 'Filled', strokeConfig);
        devFilled.name = `${iconName}${DEV_FILLED_SUFFIX}`;
        devFilled.description = filledDescription;
        devFilled.clipsContent = true;
      } else {
        // No authored Filled variant: derive the Filled glyph from the outline.
        devFilled = createDevFilled(
          outlined,
          `${iconName}${DEV_FILLED_SUFFIX}`,
          filledDescription,
          devStrokeWeight,
        );
      }
      placeNext(devFilled, CANVAS_SIZE);
      created.push(devFilled);
    } catch (error) {
      log(`Impossible de créer la version dev Filled: ${describeError(error)}`);
    }
  }

  return created;
}

/**
 * Create a scaled variant for a target size: children are cloned (instances
 * detached), resized, stroked (and filled for the Filled style), then strokes
 * are vectorized (Outlined) or turned into a Filled shape (AutoFilled), and
 * everything is merged into a `glyph` vector placed at the center of a new component.
 */
function createScaledVariant(
  source: IconGlyphSource,
  targetSize: IconSize,
  style: VariantStyle,
  strokeConfig: StrokeConfig,
): ComponentNode {
  const scale = targetSize / CANVAS_SIZE;
  const strokeWeight = strokeConfig[targetSize];

  const tempFrame = figma.createFrame();
  tempFrame.name = `Temp_${targetSize}_${style}`;
  tempFrame.resize(targetSize, targetSize);

  try {
    for (const child of source.children) {
      const clone: SceneNode = child.clone();
      tempFrame.appendChild(clone);

      // Detaching the source's own instance children would mutate the source
      // component, so instances are detached on the clones instead (inside
      // the temp frame) — nested ones too, otherwise their layers could not
      // be restyled or merged while attached.
      const processedChild: SceneNode = detachInstances(clone);

      if ('resize' in processedChild) {
        processedChild.resize(processedChild.width * scale, processedChild.height * scale);
      }
      if ('x' in processedChild) {
        processedChild.x *= scale;
        processedChild.y *= scale;
      }

      applyStrokeWeight(processedChild, strokeWeight);
      if (style === 'Filled') {
        applyIconFills(processedChild);
      }
    }

    if (style === 'Outlined' && tempFrame.children.length > 0) {
      vectorizeStrokes(tempFrame);
    }
    if (style === 'AutoFilled' && tempFrame.children.length > 0) {
      buildFilledGlyph(tempFrame);
    }

    let glyph: VectorNode | null = null;
    if (tempFrame.children.length > 0) {
      // Union first when there are several layers, so overlapping strokes (e.g.
      // a leg crossing a circle) merge into one clean outline instead of
      // overlapping sub-paths. Then flatten into a single vector.
      const layers = [...tempFrame.children];
      glyph = figma.flatten(
        layers.length > 1 ? [figma.union(layers, tempFrame)] : layers,
        tempFrame,
      );
      glyph.name = 'glyph';
      glyph.locked = false;

      if (style === 'AutoFilled') {
        removeTinyVectorSubpaths(glyph, AUTO_FILLED_MIN_SUBPATH_SIZE);
      }

      if (glyph.fills !== figma.mixed && glyph.fills.length > 0) {
        glyph.fills = [{ type: 'SOLID', color: ICON_COLORS.default }];
      }

      glyph.x = (targetSize - glyph.width) / 2;
      glyph.y = (targetSize - glyph.height) / 2;
      glyph.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
    }

    const newComponent = figma.createComponent();
    // Figma derives variant properties from component names; the property
    // names are lowercase ("size" and "filled"). "filled" is always present
    // so the generated ComponentSet exposes a boolean "filled" property.
    // The Outline row is generated first, so filled=false is the default.
    const filledValue = style === 'Outlined' ? 'false' : 'true';
    newComponent.name = `size=${targetSize}, filled=${filledValue}`;
    newComponent.resize(targetSize, targetSize);
    newComponent.fills = [];

    if (glyph) {
      newComponent.appendChild(glyph);
    }

    return newComponent;
  } finally {
    tempFrame.remove();
  }
}

/** Recursively apply the configured stroke weight and icon color to a node tree. */
export function applyStrokeWeight(node: SceneNode, strokeWeight: number): void {
  if ('strokes' in node && node.strokes.length > 0) {
    node.strokeWeight = strokeWeight;
    if (node.strokes[0]?.type === 'SOLID') {
      node.strokes = [{ type: 'SOLID', color: ICON_COLORS.default }];
    }
  }
  if ('children' in node) {
    for (const child of node.children) {
      applyStrokeWeight(child, strokeWeight);
    }
  }
}

/** Recursively force solid black fills on a node tree (Filled style). */
export function applyIconFills(node: SceneNode): void {
  if ('fills' in node && Array.isArray(node.fills) && node.fills.length > 0) {
    node.fills = [{ type: 'SOLID', color: ICON_COLORS.default }];
  }
  if ('children' in node) {
    for (const child of node.children) {
      applyIconFills(child);
    }
  }
}

/**
 * Convert strokes to filled outlines so icons render identically regardless of
 * scaling. Children are processed from the end to keep indexes stable while
 * replacing nodes.
 */
function vectorizeStrokes(frame: FrameNode): void {
  for (let index = frame.children.length - 1; index >= 0; index--) {
    const child = frame.children[index];
    if (!('strokes' in child) || child.strokes.length === 0 || !('outlineStroke' in child)) {
      continue;
    }
    try {
      const vectorized = child.outlineStroke();
      if (vectorized) {
        frame.insertChild(index, vectorized);
        child.remove();
      }
    } catch (error) {
      log(`Impossible de vectoriser les strokes de "${child.name}": ${describeError(error)}`);
    }
  }
}

/** Combine generated components into a laid-out ComponentSet named `esds/icon/<name>`. */
function createComponentSet(components: readonly ComponentNode[], name: string): ComponentSetNode {
  if (components.length === 0) {
    throw new Error('Aucun composant à assembler');
  }

  const componentSet = figma.combineAsVariants([...components], figma.currentPage);
  componentSet.name = name;

  // Layout matching the design-system reference sets (e.g. esds/icon/circle-cross).
  // Variant properties are auto-detected by Figma from component names.
  componentSet.layoutMode = 'HORIZONTAL';
  componentSet.layoutWrap = 'WRAP';
  componentSet.primaryAxisSizingMode = 'FIXED';
  componentSet.counterAxisSizingMode = 'AUTO';
  componentSet.primaryAxisAlignItems = 'MIN';
  componentSet.counterAxisAlignItems = 'CENTER';
  componentSet.itemSpacing = SET_GAP;
  componentSet.counterAxisSpacing = SET_ROW_GAP;
  componentSet.paddingTop = SET_PADDING;
  componentSet.paddingBottom = SET_PADDING;
  componentSet.paddingLeft = SET_PADDING;
  componentSet.paddingRight = SET_PADDING;
  componentSet.clipsContent = false;
  componentSet.fills = [];
  componentSet.strokes = [{ type: 'SOLID', color: SET_BORDER_COLOR }];
  componentSet.strokeWeight = 1;
  componentSet.strokeAlign = 'INSIDE';
  componentSet.dashPattern = [10, 5];
  componentSet.cornerRadius = 5;
  // The border must not take layout space, otherwise the 40px icon wraps to a new row.
  componentSet.strokesIncludedInLayout = false;

  try {
    componentSet.resize(COMPONENT_SET_WIDTH, componentSet.height);
  } catch (error) {
    log(`Redimensionnement du ComponentSet impossible: ${describeError(error)}`);
  }

  return componentSet;
}

/** Validate a selection for generation, returning the valid icon sources. */
export function selectValidIcons(selection: readonly SceneNode[]): IconSource[] {
  return selection.filter(
    (node): node is IconSource => isIconSource(node) && validateSingleIcon(node).valid,
  );
}

export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function log(message: string): void {
  if (__DEBUG__) {
    console.log('[Icon Plugin]', message);
  }
}
