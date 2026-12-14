import { removeTinySubpaths } from './path-geometry.ts';
import {
  attachToFrame,
  classifyShapes,
  collectLeafShapes,
  explodeVectors,
  hasVisibleFills,
  hasVisibleStrokes,
  moveToFrameRoot,
  outlineOf,
  solidFillOf,
  subtractOf,
  unionOf,
  type ShapeNode,
} from './shapes.ts';

/*
 * Automatic Filled glyph, derived from the stroked Outlined source the same way
 * the manual Filled icons are drawn (e.g. circle-cross: solid disc, cross knocked out):
 *   - containers = closed shapes (circle, rect, closed path...) that are not
 *     inside another closed shape → become solid (interior + stroke),
 *   - details = everything else (open lines, shapes inside a container) →
 *     knocked out where they sit inside a container, kept solid outside,
 *   - a container's own stroke is never cut, so a detail touching the border
 *     does not notch it.
 * Formula: Filled = (Containers ∪ Details) − (Details ∩ ContainerInterior)
 */

/**
 * Border tolerance (px): details overlapping a container's border by less than
 * this are treated as touching the border, not as knock-outs.
 */
const BORDER_TOLERANCE = 0.1;

/** Sub-paths smaller than this (px) in both directions are dropped from the auto Filled glyph. */
export const AUTO_FILLED_MIN_SUBPATH_SIZE = 0.25;

/**
 * Replace the (scaled, stroked) layers of the frame with a single Filled shape.
 * Returns the resulting node, or `null` when the frame holds no visible shape.
 */
export function buildFilledGlyph(frame: FrameNode): SceneNode | null {
  let leaves = collectLeafShapes(frame);
  for (const leaf of leaves) {
    moveToFrameRoot(leaf, frame);
  }
  // A single vector often holds the whole icon (e.g. Lucide imports: the circle
  // AND the open strokes in one layer): split it into one layer per sub-path.
  leaves = explodeVectors(leaves, frame);
  // Remove whatever is left (hidden layers, empty frames).
  for (const child of [...frame.children]) {
    if (!leaves.includes(child as ShapeNode)) {
      child.remove();
    }
  }

  const { containers, details } = classifyShapes(leaves);

  // containerPieces: container fill + stroke → solid body
  // interiorPieces: container fill → area where details are knocked out
  // cutterPieces: container stroke, slightly thicker → removed from the interior,
  //   so details touching the border (or poking a hair into it) leave no notch.
  const containerPieces: SceneNode[] = [];
  const interiorPieces: SceneNode[] = [];
  const cutterPieces: SceneNode[] = [];
  const detailPieces: SceneNode[] = [];

  for (const container of containers) {
    containerPieces.push(solidFillOf(container, frame));
    interiorPieces.push(solidFillOf(container, frame));
    if (hasVisibleStrokes(container)) {
      const outline = outlineOf(container, frame);
      if (outline) {
        containerPieces.push(outline);
      }
      const thick = attachToFrame(container.clone(), frame);
      if (typeof thick.strokeWeight === 'number') {
        thick.strokeWeight += 2 * BORDER_TOLERANCE;
      }
      const thickOutline = outlineOf(thick, frame);
      thick.remove();
      if (thickOutline) {
        cutterPieces.push(thickOutline);
      }
    }
  }

  for (const detail of details) {
    if (hasVisibleStrokes(detail)) {
      const outline = outlineOf(detail, frame);
      if (outline) {
        detailPieces.push(outline);
      }
    }
    if (hasVisibleFills(detail)) {
      detailPieces.push(solidFillOf(detail, frame));
    }
  }

  // The original layers are no longer needed.
  for (const leaf of leaves) {
    leaf.remove();
  }

  const containerShape = unionOf(containerPieces, frame);
  let interiorShape = unionOf(interiorPieces, frame);
  const cutterShape = unionOf(cutterPieces, frame);
  const detailShape = unionOf(detailPieces, frame);

  if (interiorShape && cutterShape) {
    interiorShape = subtractOf(interiorShape, cutterShape, frame);
  } else if (cutterShape) {
    cutterShape.remove();
  }

  if (!containerShape || !detailShape) {
    interiorShape?.remove();
    return containerShape ?? detailShape;
  }
  if (!interiorShape) {
    return figma.union([containerShape, detailShape], frame);
  }

  // The union merges details touching a container (e.g. clock legs) into one
  // clean contour; the intersection is what gets knocked out (e.g. the "+").
  const knockout = figma.intersect(
    [attachToFrame(detailShape.clone(), frame), interiorShape],
    frame,
  );
  const merged = figma.union([containerShape, detailShape], frame);
  return subtractOf(merged, knockout, frame);
}

/** Drop micro slivers left by boolean operations (e.g. a round cap poking 0.01px into a hole). */
export function removeTinyVectorSubpaths(vector: VectorNode, minSize: number): void {
  let changed = false;
  const paths = vector.vectorPaths.map((path): VectorPath => {
    const cleaned = removeTinySubpaths(path.data, minSize);
    if (cleaned === null) {
      return path;
    }
    changed = true;
    return { windingRule: path.windingRule, data: cleaned };
  });
  if (changed) {
    vector.vectorPaths = paths;
  }
}
