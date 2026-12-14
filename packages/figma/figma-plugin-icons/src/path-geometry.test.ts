import { describe, expect, it } from 'vitest';

import {
  isBoxInside,
  isClosedPathData,
  isClosedSubpath,
  pathBounds,
  removeTinySubpaths,
  splitSubpaths,
} from './path-geometry.ts';

describe('splitSubpaths', () => {
  it('splits on move commands', () => {
    expect(splitSubpaths('M 0 0 L 1 1 Z M 2 2 L 3 3')).toEqual(['M 0 0 L 1 1 Z', 'M 2 2 L 3 3']);
  });
});

describe('closed paths', () => {
  it('detects closed sub-paths and path data', () => {
    expect(isClosedSubpath('M 0 0 L 1 1 Z ')).toBe(true);
    expect(isClosedSubpath('M 0 0 L 1 1')).toBe(false);
    expect(isClosedPathData('M 0 0 L 1 1 Z M 2 2 L 3 3 Z')).toBe(true);
    expect(isClosedPathData('M 0 0 L 1 1 Z M 2 2 L 3 3')).toBe(false);
  });
});

describe('pathBounds', () => {
  it('computes the bounds of the coordinates', () => {
    expect(pathBounds('M 1 2 L 4 -2 L 2.5 6e-1')).toEqual({ x: 1, y: -2, width: 3, height: 4 });
    expect(pathBounds('Z')).toBeNull();
  });
});

describe('removeTinySubpaths', () => {
  it('drops sub-paths smaller than the threshold in both directions', () => {
    expect(removeTinySubpaths('M 0 0 L 10 10 Z M 5 5 L 5.1 5.1 Z', 0.25)).toBe('M 0 0 L 10 10 Z');
  });

  it('keeps thin but long sub-paths and reports no change', () => {
    expect(removeTinySubpaths('M 0 0 L 10 0.1 Z', 0.25)).toBeNull();
  });
});

describe('isBoxInside', () => {
  const outer = { x: 0, y: 0, width: 24, height: 24 };

  it('accepts a strictly smaller box inside', () => {
    expect(isBoxInside({ x: 4, y: 4, width: 8, height: 8 }, outer)).toBe(true);
  });

  it('rejects boxes sticking out, of equal size, or missing', () => {
    expect(isBoxInside({ x: 20, y: 4, width: 8, height: 8 }, outer)).toBe(false);
    expect(isBoxInside(outer, outer)).toBe(false);
    expect(isBoxInside(null, outer)).toBe(false);
  });
});
