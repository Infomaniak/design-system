import { pathBounds } from './path-geometry.ts';
import {
  attachToFrame,
  classifyShapes,
  cloneLeafShapesInto,
  explodeVectors,
  hasVisibleStrokes,
  outlineOf,
  solidFillOf,
  subtractOf,
  type ShapeNode,
} from './shapes.ts';
import { CANVAS_SIZE, ICON_COLORS } from './tokens.ts';

/*
 * Dev versions: single 24px components with live (editable) strokes.
 *
 *   esds/icon/<name>          COMPONENT 24×24, clipped, no fill
 *     └ glyph                 VECTOR, live strokes (round caps/joins), SCALE
 *
 *   esds/icon/<name>-filled   COMPONENT 24×24, clipped, no fill, description "@filled …"
 *     └ Subtract              BOOLEAN SUBTRACT, icon-color fill
 *         ├ shape             VECTOR, solid silhouette of the closed shape(s) (fill + stroke)
 *         └ glyph             VECTOR, live strokes of the inner details (knocked out)
 *
 *   Details outside the closed shape(s) (e.g. clock legs) cannot be knocked out:
 *     └ Union                 BOOLEAN UNION, icon-color fill
 *         ├ Subtract          (as above)
 *         └ glyph             VECTOR, live strokes of the outer details
 */

/** A detail sticking out of the silhouette by more than this (px) is not inside it. */
const INSIDE_TOLERANCE = 0.25;

function applyDevStroke(node: ShapeNode, strokeWeight: number): void {
  node.strokes = [{ type: 'SOLID', color: ICON_COLORS.default }];
  node.strokeWeight = strokeWeight;
  node.strokeAlign = 'CENTER';
  node.strokeCap = 'ROUND';
  node.strokeJoin = 'ROUND';
  node.fills = [];
}

/** Merge several stroked layers into ONE vector, strokes kept live. */
function mergeStroked(
  nodes: readonly ShapeNode[],
  frame: FrameNode,
  strokeWeight: number,
): ShapeNode | null {
  if (nodes.length === 0) {
    return null;
  }
  const merged: ShapeNode =
    nodes.length === 1 && nodes[0].type === 'VECTOR' ? nodes[0] : figma.flatten([...nodes], frame);
  attachToFrame(merged, frame);
  applyDevStroke(merged, strokeWeight);
  merged.name = 'glyph';
  merged.locked = false;
  merged.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
  return merged;
}

function createDevComponent(name: string, description: string): ComponentNode {
  const component = figma.createComponent();
  component.name = name;
  component.resize(CANVAS_SIZE, CANVAS_SIZE);
  component.fills = [];
  component.clipsContent = true;
  component.description = description;
  return component;
}

/** Move a node from the temp frame into the component, keeping its position. */
function moveIntoComponent(node: SceneNode, component: ComponentNode): void {
  const { x, y } = node;
  component.appendChild(node);
  node.x = x;
  node.y = y;
}

function createDevFrame(): FrameNode {
  const frame = figma.createFrame();
  frame.name = 'Temp_dev';
  frame.resize(CANVAS_SIZE, CANVAS_SIZE);
  return frame;
}

/**
 * Whether the detail (stroke included) lies entirely inside the solid silhouette:
 * computed with a temporary boolean, `detail − silhouette` must be (almost) empty.
 */
function isInsideShape(detail: ShapeNode, silhouette: SceneNode, frame: FrameNode): boolean {
  const piece = hasVisibleStrokes(detail) ? outlineOf(detail, frame) : solidFillOf(detail, frame);
  if (!piece) {
    return false;
  }
  const rest = subtractOf(piece, attachToFrame(silhouette.clone(), frame), frame);
  const inside = rest.fillGeometry.every((geometry) => {
    const bounds = pathBounds(geometry.data);
    return !bounds || (bounds.width <= INSIDE_TOLERANCE && bounds.height <= INSIDE_TOLERANCE);
  });
  rest.remove();
  return inside;
}

/** Dev Outline: the source layers merged into one `glyph` vector with live strokes. */
export function createDevOutline(
  source: BaseNode & ChildrenMixin,
  name: string,
  description: string,
  strokeWeight: number,
): ComponentNode {
  const frame = createDevFrame();
  try {
    const glyph = mergeStroked(cloneLeafShapesInto(source, frame), frame, strokeWeight);
    const component = createDevComponent(name, description);
    if (glyph) {
      moveIntoComponent(glyph, component);
    }
    return component;
  } finally {
    frame.remove();
  }
}

/**
 * Dev Filled: closed shapes become a solid silhouette; the details inside it are
 * knocked out with live strokes, the details outside stay solid strokes on top.
 */
export function createDevFilled(
  source: BaseNode & ChildrenMixin,
  name: string,
  description: string,
  strokeWeight: number,
): ComponentNode {
  const frame = createDevFrame();
  try {
    const leaves = explodeVectors(cloneLeafShapesInto(source, frame), frame);
    for (const leaf of leaves) {
      applyDevStroke(leaf, strokeWeight);
    }
    const { containers, details } = classifyShapes(leaves);
    const component = createDevComponent(name, description);

    if (containers.length === 0) {
      // Nothing to fill: same as the Outline version.
      const glyph = mergeStroked(leaves, frame, strokeWeight);
      if (glyph) {
        moveIntoComponent(glyph, component);
      }
      return component;
    }

    // Silhouette: fill + outlined stroke of each container, flattened into one solid vector.
    const pieces: SceneNode[] = [];
    for (const container of containers) {
      pieces.push(solidFillOf(container, frame));
      const outline = outlineOf(container, frame);
      if (outline) {
        pieces.push(outline);
      }
      container.remove();
    }
    const silhouette = attachToFrame(
      figma.flatten(pieces.length > 1 ? [figma.union(pieces, frame)] : pieces, frame),
      frame,
    );
    silhouette.name = 'shape';
    silhouette.strokes = [];
    silhouette.fills = [{ type: 'SOLID', color: ICON_COLORS.default }];
    silhouette.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };

    const inner: ShapeNode[] = [];
    const outer: ShapeNode[] = [];
    for (const detail of details) {
      (isInsideShape(detail, silhouette, frame) ? inner : outer).push(detail);
    }

    // Every live-stroke layer is named "glyph", wherever it sits in the icon.
    const innerGlyph = mergeStroked(inner, frame, strokeWeight);
    const outerGlyph = mergeStroked(outer, frame, strokeWeight);

    let root: SceneNode & MinimalFillsMixin = silhouette;
    if (innerGlyph) {
      root = subtractOf(silhouette, innerGlyph, frame);
      root.name = 'Subtract';
    }
    if (outerGlyph) {
      frame.insertChild(0, root);
      root = figma.union([root, outerGlyph], frame);
      root.name = 'Union';
    }
    root.fills = [{ type: 'SOLID', color: ICON_COLORS.default }];

    moveIntoComponent(root, component);
    return component;
  } finally {
    frame.remove();
  }
}
