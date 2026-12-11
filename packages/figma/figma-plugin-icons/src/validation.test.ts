import { describe, expect, it } from 'vitest';

import {
  hasStrokesDeeply,
  isGenerated,
  isIconSource,
  sourceTypeLabel,
  validateSelection,
  validateSingleIcon,
} from './validation.ts';

type NodeOverrides = Record<string, unknown>;

function fakeNode(overrides: NodeOverrides = {}): SceneNode {
  return {
    id: 'node:1',
    type: 'COMPONENT',
    name: 'icon',
    width: 24,
    height: 24,
    strokes: [],
    children: [],
    ...overrides,
  } as unknown as SceneNode;
}

function fakeComponent(overrides: NodeOverrides = {}): ComponentNode {
  return fakeNode(overrides) as unknown as ComponentNode;
}

function fakeSet(children: SceneNode[], overrides: NodeOverrides = {}): ComponentSetNode {
  return fakeNode({ type: 'COMPONENT_SET', children, ...overrides }) as unknown as ComponentSetNode;
}

describe('isIconSource', () => {
  it.each(['COMPONENT', 'COMPONENT_SET', 'FRAME', 'GROUP'])('accepts %s nodes', (type) => {
    expect(isIconSource(fakeNode({ type }))).toBe(true);
  });

  it.each(['INSTANCE', 'VECTOR', 'TEXT'])('rejects %s nodes', (type) => {
    expect(isIconSource(fakeNode({ type }))).toBe(false);
  });
});

describe('sourceTypeLabel', () => {
  it.each([
    ['COMPONENT', 'Component'],
    ['COMPONENT_SET', 'ComponentSet'],
    ['FRAME', 'Frame'],
    ['GROUP', 'Groupe'],
    ['VECTOR', 'VECTOR'],
  ])('labels %s nodes as %s', (type, label) => {
    expect(sourceTypeLabel(fakeNode({ type }))).toBe(label);
  });
});

describe('isGenerated', () => {
  it('detects generated names', () => {
    expect(isGenerated('eye [generated]')).toBe(true);
  });

  it('accepts regular names', () => {
    expect(isGenerated('eye')).toBe(false);
  });
});

describe('hasStrokesDeeply', () => {
  it('detects direct strokes', () => {
    expect(hasStrokesDeeply(fakeNode({ strokes: [{ type: 'SOLID' }] }))).toBe(true);
  });

  it('detects strokes nested in children', () => {
    const child = fakeNode({
      type: 'FRAME',
      children: [fakeNode({ strokes: [{ type: 'SOLID' }] })],
    });
    expect(hasStrokesDeeply(child)).toBe(true);
  });

  it('returns false when no descendant has strokes', () => {
    const child = fakeNode({ type: 'FRAME', children: [fakeNode({ name: 'leaf' })] });
    expect(hasStrokesDeeply(child)).toBe(false);
  });
});

describe('validateSingleIcon', () => {
  it('accepts a valid component', () => {
    const component = fakeComponent({
      name: 'eye',
      children: [fakeNode({ strokes: [{ type: 'SOLID' }] })],
    });
    expect(validateSingleIcon(component)).toEqual({
      id: 'node:1',
      name: 'eye',
      type: 'Component',
      valid: true,
      reason: null,
    });
  });

  it('accepts a valid frame (e.g. an icon inserted by the Lucide plugin)', () => {
    const frame = fakeNode({
      type: 'FRAME',
      name: 'alarm-clock',
      children: [fakeNode({ type: 'VECTOR', strokes: [{ type: 'SOLID' }] })],
    }) as FrameNode;
    expect(validateSingleIcon(frame)).toMatchObject({ valid: true, type: 'Frame' });
  });

  it('rejects already generated components', () => {
    const component = fakeComponent({ name: 'eye [generated]', strokes: [{ type: 'SOLID' }] });
    expect(validateSingleIcon(component).reason).toBe('already-generated');
  });

  it('rejects components with the wrong size and reports it', () => {
    const component = fakeComponent({ width: 16, height: 16, strokes: [{ type: 'SOLID' }] });
    expect(validateSingleIcon(component).reason).toBe('not-24x24');
    expect(validateSingleIcon(component).currentSize).toBe('16×16');
  });

  it('rejects childless components even when they carry their own strokes', () => {
    const component = fakeComponent({ name: 'eye', strokes: [{ type: 'SOLID' }] });
    expect(validateSingleIcon(component).reason).toBe('empty');
  });

  it('rejects component sets without a 24x24 variant', () => {
    const small = fakeComponent({
      name: 'size=16',
      width: 16,
      height: 16,
      strokes: [{ type: 'SOLID' }],
    });
    expect(validateSingleIcon(fakeSet([small])).reason).toBe('no-24x24-variant');
  });

  it('rejects component sets whose 24x24 variant has no strokes', () => {
    const variant = fakeComponent({ name: 'size=24', children: [fakeNode({ name: 'child' })] });
    expect(validateSingleIcon(fakeSet([variant])).reason).toBe('no-strokes');
  });

  it('rejects sets whose named Filled variant would generate an empty icon', () => {
    const outlined = fakeComponent({
      name: 'filled=false',
      children: [fakeNode({ strokes: [{ type: 'SOLID' }] })],
    });
    const filled = fakeComponent({
      name: 'filled=true',
      children: [fakeNode({ name: 'child' })],
    });
    expect(validateSingleIcon(fakeSet([outlined, filled])).reason).toBe('no-strokes');
  });

  it('ignores named variants whose height differs from the canvas size', () => {
    const wrongHeight = fakeComponent({
      name: 'filled=false',
      width: 24,
      height: 16,
      strokes: [{ type: 'SOLID' }],
    });
    const fallback = fakeComponent({
      name: 'size=24',
      children: [fakeNode({ strokes: [{ type: 'SOLID' }] })],
    });
    expect(validateSingleIcon(fakeSet([wrongHeight, fallback])).valid).toBe(true);
  });

  it('accepts component sets through their 24x24 variant', () => {
    const small = fakeComponent({ name: 'size=16', width: 16, height: 16, strokes: [] });
    const variant = fakeComponent({
      name: 'size=24',
      children: [fakeNode({ strokes: [{ type: 'SOLID' }] })],
    });
    expect(validateSingleIcon(fakeSet([small, variant])).valid).toBe(true);
  });

  it('rounds the reported size', () => {
    const component = fakeComponent({ width: 23.4, height: 24.6, strokes: [{ type: 'SOLID' }] });
    expect(validateSingleIcon(component).currentSize).toBe('23×25');
  });
});

describe('validateSelection', () => {
  it('summarizes a mixed selection', () => {
    const valid = fakeComponent({
      name: 'eye',
      children: [fakeNode({ strokes: [{ type: 'SOLID' }] })],
    });
    const wrongSize = fakeComponent({ name: 'bolt', width: 16, height: 16 });
    const text = fakeNode({ type: 'TEXT', name: 'label' });

    const summary = validateSelection([valid, wrongSize, text]);
    expect(summary.validCount).toBe(1);
    expect(summary.icons).toHaveLength(3);
    expect(summary.icons[0].valid).toBe(true);
    expect(summary.icons[1].reason).toBe('not-24x24');
    expect(summary.icons[2].reason).toBe('not-a-component');
  });

  it('attaches the suggested name and tags to valid icons only', () => {
    const valid = fakeComponent({
      name: 'lucide/EyeOff',
      description: '#hidden',
      children: [fakeNode({ strokes: [{ type: 'SOLID' }] })],
    });
    const invalid = fakeComponent({ name: 'bolt', width: 16, height: 16 });

    const [validIcon, invalidIcon] = validateSelection([valid, invalid]).icons;
    expect(validIcon.suggestedName).toBe('eye-slash');
    expect(validIcon.suggestedTags?.startsWith('#hidden ')).toBe(true);
    expect(invalidIcon.suggestedName).toBeUndefined();
    expect(invalidIcon.suggestedTags).toBeUndefined();
  });

  it('handles an empty selection', () => {
    expect(validateSelection([])).toEqual({ icons: [], validCount: 0 });
  });
});
