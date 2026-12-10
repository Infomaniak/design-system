import { describe, expect, it } from 'vitest';

import {
  baseIconName,
  cleanTypedName,
  finalIconName,
  iconNameRemarks,
  suggestIconName,
} from './naming.ts';

describe('baseIconName', () => {
  it.each([
    ['lucide/alarm-clock', 'alarm-clock'],
    ['eye [generated]', 'eye'],
    ['Trash (copy)', 'trash'],
    ['EyeOff', 'eye-off'],
    ['Éclair', 'eclair'],
    ['calendar_heart.v2', 'calendar-heart-v2'],
    ['heart-filled', 'heart'],
    ['icon-bell', 'bell'],
    ['bell-icon', 'bell'],
    ['', ''],
  ])('cleans %j into %j', (raw, expected) => {
    expect(baseIconName(raw)).toBe(expected);
  });
});

describe('suggestIconName', () => {
  it.each([
    ['eye-off', 'eye-slash'],
    ['circle-x', 'circle-cross'],
    ['rotate-cw', 'rotate-clockwise'],
    ['rotate-ccw', 'rotate-counter-clockwise'],
    ['Arrow anti-clockwise', 'arrow-counter-clockwise'],
    ['arrow-up-dashed', 'arrow-dashed-up'],
    ['arrow-right-up', 'arrow-up-right'],
    ['arrow-right-up-bend', 'arrow-bend-up-right'],
    ['file-dashed', 'file-dashed'],
  ])('suggests %j for %j', (raw, expected) => {
    expect(suggestIconName(raw)).toBe(expected);
  });

  it('ignores inherited object keys', () => {
    expect(suggestIconName('constructor-to-string')).toBe('constructor-to-string');
  });
});

describe('iconNameRemarks', () => {
  it('flags digits', () => {
    expect(iconNameRemarks('trash-2')).toHaveLength(1);
  });

  it('accepts names without digits', () => {
    expect(iconNameRemarks('trash-lines')).toEqual([]);
  });
});

describe('cleanTypedName', () => {
  it('strips a retyped prefix and slashes', () => {
    expect(cleanTypedName('  esds/icon/eye-slash/ ')).toBe('eye-slash');
  });
});

describe('finalIconName', () => {
  it('uses the typed name when there is one', () => {
    expect(finalIconName('EyeOff', 'eye-hidden')).toBe('esds/icon/eye-hidden');
  });

  it('falls back to the suggestion, then to "icon"', () => {
    expect(finalIconName('EyeOff', '   ')).toBe('esds/icon/eye-slash');
    expect(finalIconName('[generated]')).toBe('esds/icon/icon');
  });
});
