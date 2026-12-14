import { isBoxInside, isClosedPathData, isClosedSubpath, splitSubpaths } from './path-geometry.ts';
import { ICON_COLORS } from './tokens.ts';

/*
 * Figma-coupled helpers shared by the Filled glyph derivation and the dev icons.
 * They all work on layers placed at the root of a temporary frame.
 */

/** Leaf layer types that hold actual geometry. */
export type ShapeNode =
  | VectorNode
  | EllipseNode
  | RectangleNode
  | LineNode
  | PolygonNode
  | StarNode
  | BooleanOperationNode;

const SHAPE_TYPES: ReadonlySet<NodeType> = new Set<NodeType>([
  'VECTOR',
  'ELLIPSE',
  'RECTANGLE',
  'LINE',
  'POLYGON',
  'STAR',
  'BOOLEAN_OPERATION',
]);

export function isShapeNode(node: SceneNode): node is ShapeNode {
  return SHAPE_TYPES.has(node.type);
}

/** Collect the visible leaf shapes of a node tree (boolean operations are kept whole). */
export function collectLeafShapes(
  node: BaseNode & ChildrenMixin,
  out: ShapeNode[] = [],
): ShapeNode[] {
  for (const child of node.children) {
    if (!child.visible) {
      continue;
    }
    if (isShapeNode(child)) {
      out.push(child);
    } else if ('children' in child) {
      collectLeafShapes(child, out);
    }
  }
  return out;
}

/** Whether a shape is closed (its interior can be filled). */
export function isClosedShape(node: ShapeNode): boolean {
  switch (node.type) {
    case 'RECTANGLE':
    case 'POLYGON':
    case 'STAR':
    case 'BOOLEAN_OPERATION':
      return true;
    case 'LINE':
      return false;
    case 'ELLIPSE': {
      const arc = node.arcData;
      return Math.abs(arc.endingAngle - arc.startingAngle) >= 2 * Math.PI - 0.001;
    }
    case 'VECTOR':
      return (
        node.vectorPaths.length > 0 && node.vectorPaths.every((path) => isClosedPathData(path.data))
      );
  }
}

function hasVisiblePaints(paints: readonly Paint[] | PluginAPI['mixed']): boolean {
  return Array.isArray(paints) && paints.some((paint: Paint) => paint.visible !== false);
}

export function hasVisibleFills(node: ShapeNode): boolean {
  return hasVisiblePaints(node.fills);
}

export function hasVisibleStrokes(node: ShapeNode): boolean {
  if (!hasVisiblePaints(node.strokes)) {
    return false;
  }
  // strokeWeight is `figma.mixed` on rectangles with per-side weights.
  return typeof node.strokeWeight !== 'number' || node.strokeWeight > 0;
}

/**
 * Re-parent a node into the frame while keeping its position relative to the
 * frame's coordinate space. `clone()`, `outlineStroke()` and boolean operations
 * may put the new node elsewhere, with coordinates relative to the temp frame.
 */
export function attachToFrame<T extends SceneNode>(node: T, frame: FrameNode): T {
  if (node.parent !== frame) {
    const transform = node.relativeTransform;
    frame.appendChild(node);
    node.relativeTransform = transform;
  }
  return node;
}

/** Move a nested leaf to the root of the frame, keeping its visual position. */
export function moveToFrameRoot(node: SceneNode, frame: FrameNode): void {
  if (node.parent === frame) {
    return;
  }
  const nodeTransform = node.absoluteTransform;
  const frameTransform = frame.absoluteTransform;
  frame.appendChild(node);
  node.relativeTransform = [
    [nodeTransform[0][0], nodeTransform[0][1], nodeTransform[0][2] - frameTransform[0][2]],
    [nodeTransform[1][0], nodeTransform[1][1], nodeTransform[1][2] - frameTransform[1][2]],
  ];
}

/**
 * Detach instances recursively on a copy: detaching an outer instance keeps
 * the instances nested inside it linked, and layers inside an attached
 * instance cannot be moved out or merged later (Figma forbids re-parenting
 * out of instances). The copy is never the source itself, so the source is
 * never modified.
 */
export function detachInstances(node: SceneNode): SceneNode {
  if (node.type === 'INSTANCE') {
    const detached = node.detachInstance();
    for (const child of [...detached.children]) {
      detachInstances(child);
    }
    return detached;
  }
  if ('children' in node) {
    for (const child of [...node.children]) {
      detachInstances(child);
    }
  }
  return node;
}

/**
 * Copy the visible layers of a 24px source into the frame. Instances are
 * detached on the copies, never on the source.
 */
export function cloneSourceInto(source: BaseNode & ChildrenMixin, frame: FrameNode): void {
  for (const child of source.children) {
    if (!child.visible) {
      continue;
    }
    detachInstances(attachToFrame(child.clone(), frame));
  }
}

/** Copy the source layers into the frame and flatten them into root-level leaf shapes. */
export function cloneLeafShapesInto(
  source: BaseNode & ChildrenMixin,
  frame: FrameNode,
): ShapeNode[] {
  cloneSourceInto(source, frame);
  const leaves = collectLeafShapes(frame);
  for (const leaf of leaves) {
    moveToFrameRoot(leaf, frame);
  }
  return leaves;
}

/** Outline of the node's stroke, as a filled vector placed in the frame. */
export function outlineOf(node: ShapeNode, frame: FrameNode): VectorNode | null {
  const outline = node.outlineStroke();
  return outline ? attachToFrame(outline, frame) : null;
}

/** Copy of the node with a solid icon-color fill and no stroke. */
export function solidFillOf(node: ShapeNode, frame: FrameNode): ShapeNode {
  const copy = attachToFrame(node.clone(), frame);
  copy.strokes = [];
  copy.fills = [{ type: 'SOLID', color: ICON_COLORS.default }];
  return copy;
}

export function unionOf(nodes: readonly SceneNode[], frame: FrameNode): SceneNode | null {
  if (nodes.length === 0) {
    return null;
  }
  if (nodes.length === 1) {
    return nodes[0];
  }
  return figma.union([...nodes], frame);
}

/**
 * `base` minus `cutter`. Figma subtracts the upper layers from the bottom one,
 * so the base is moved to the bottom and the cutter to the top first.
 */
export function subtractOf(
  base: SceneNode,
  cutter: SceneNode,
  frame: FrameNode,
): BooleanOperationNode {
  frame.insertChild(0, base);
  frame.appendChild(cutter);
  return figma.subtract([base, cutter], frame);
}

/** Classify leaves: closed shapes not inside another closed shape are containers. */
export function classifyShapes(leaves: readonly ShapeNode[]): {
  readonly containers: ShapeNode[];
  readonly details: ShapeNode[];
} {
  const closed = leaves.filter(isClosedShape);
  const containers: ShapeNode[] = [];
  const details: ShapeNode[] = [];
  for (const leaf of leaves) {
    const insideOther = closed.some(
      (shape) => shape !== leaf && isBoxInside(leaf.absoluteBoundingBox, shape.absoluteBoundingBox),
    );
    if (isClosedShape(leaf) && !insideOther) {
      containers.push(leaf);
    } else {
      details.push(leaf);
    }
  }
  return { containers, details };
}

/**
 * Split multi-sub-path vectors into one vector per sub-path, so closed shapes
 * and open strokes held by a single layer (e.g. Lucide imports) can be
 * classified separately. Setting `vectorPaths` on a clone keeps the geometry in place.
 */
export function explodeVectors(leaves: readonly ShapeNode[], frame: FrameNode): ShapeNode[] {
  const result: ShapeNode[] = [];
  for (const leaf of leaves) {
    if (leaf.type !== 'VECTOR') {
      result.push(leaf);
      continue;
    }
    const parts: VectorPath[] = leaf.vectorPaths.flatMap((path) =>
      splitSubpaths(path.data).map((data): VectorPath => {
        if (!isClosedSubpath(data)) {
          return { windingRule: 'NONE', data };
        }
        return { windingRule: path.windingRule === 'NONE' ? 'NONZERO' : path.windingRule, data };
      }),
    );
    if (parts.length <= 1) {
      result.push(leaf);
      continue;
    }
    // Caps/joins live on the vector network vertices and are reset when the
    // paths are replaced: restore them from the source (round by default).
    const cap: StrokeCap = typeof leaf.strokeCap === 'string' ? leaf.strokeCap : 'ROUND';
    const join: StrokeJoin = typeof leaf.strokeJoin === 'string' ? leaf.strokeJoin : 'ROUND';
    for (const part of parts) {
      const piece = attachToFrame(leaf.clone(), frame);
      piece.vectorPaths = [part];
      piece.strokeCap = cap;
      piece.strokeJoin = join;
      result.push(piece);
    }
    leaf.remove();
  }
  return result;
}
