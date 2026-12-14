/*
 * Pure helpers over SVG path data strings (`VectorPath.data`) and bounding boxes.
 * Figma emits normalized path data: absolute commands (M, L, C, Q, Z) separated by spaces.
 */

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Split path data into its sub-paths (one per `M` command), trimmed, without empty entries. */
export function splitSubpaths(data: string): string[] {
  return data
    .split(/(?=M)/)
    .map((subpath) => subpath.trim())
    .filter((subpath) => subpath.length > 0);
}

/** A sub-path is closed when it ends with a `Z` command. */
export function isClosedSubpath(data: string): boolean {
  return /Z\s*$/i.test(data.trim());
}

/** Path data is closed when every one of its sub-paths contains a `Z` command. */
export function isClosedPathData(data: string): boolean {
  return splitSubpaths(data).every((subpath) => subpath.includes('Z'));
}

/**
 * Approximate bounds of path data from its coordinates (control points included).
 * Returns `null` when the data holds no coordinate pair.
 */
export function pathBounds(data: string): Box | null {
  const numbers = (data.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number);
  if (numbers.length < 2) {
    return null;
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    minX = Math.min(minX, numbers[index]);
    maxX = Math.max(maxX, numbers[index]);
    minY = Math.min(minY, numbers[index + 1]);
    maxY = Math.max(maxY, numbers[index + 1]);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

/** Whether the bounds are smaller than `minSize` in both directions. */
export function isTinyBox(box: Box, minSize: number): boolean {
  return box.width < minSize && box.height < minSize;
}

/**
 * Remove the sub-paths smaller than `minSize` (px) in both directions, such as
 * micro slivers left by boolean operations. Returns `null` when nothing was removed.
 */
export function removeTinySubpaths(data: string, minSize: number): string | null {
  const subpaths = data.split(/(?=M)/);
  const kept = subpaths.filter((subpath) => {
    const bounds = pathBounds(subpath);
    return bounds === null || !isTinyBox(bounds, minSize);
  });
  if (kept.length === subpaths.length) {
    return null;
  }
  return kept.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Whether `inner` lies inside `outer` (with a 0.01px tolerance) and is strictly
 * smaller in area.
 */
export function isBoxInside(inner: Box | null, outer: Box | null): boolean {
  if (!inner || !outer) {
    return false;
  }
  const epsilon = 0.01;
  return (
    inner.x >= outer.x - epsilon &&
    inner.y >= outer.y - epsilon &&
    inner.x + inner.width <= outer.x + outer.width + epsilon &&
    inner.y + inner.height <= outer.y + outer.height + epsilon &&
    inner.width * inner.height < outer.width * outer.height
  );
}
