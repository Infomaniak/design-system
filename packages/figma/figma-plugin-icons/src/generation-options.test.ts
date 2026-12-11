import { describe, expect, it } from 'vitest';

import {
  DEFAULT_GENERATION_SWITCHES,
  hasAnyGenerationSwitch,
  loadGenerationSwitches,
  parseGenerationOptions,
  parseGenerationSwitches,
  saveGenerationSwitches,
} from './generation-options.ts';
import type { KeyValueStore } from './stroke-config.ts';

function memoryStore(initial: Record<string, unknown> = {}): KeyValueStore & {
  data: Record<string, unknown>;
} {
  const data = { ...initial };
  return {
    data,
    get: (key) => Promise.resolve(data[key]),
    set: (key, value) => {
      data[key] = value;
      return Promise.resolve();
    },
  };
}

describe('parseGenerationSwitches', () => {
  it('completes missing or invalid switches with the fallback', () => {
    expect(parseGenerationSwitches({ devFilled: true, devOutline: 'no' })).toEqual({
      ...DEFAULT_GENERATION_SWITCHES,
      devFilled: true,
    });
    expect(parseGenerationSwitches(null)).toEqual(DEFAULT_GENERATION_SWITCHES);
  });
});

describe('parseGenerationOptions', () => {
  it('turns on only explicit true switches', () => {
    const options = parseGenerationOptions({ designerOutline: true, devOutline: 1 });
    expect(options).toEqual({
      designerOutline: true,
      designerFilled: false,
      devOutline: false,
      devFilled: false,
      names: {},
      tags: {},
    });
  });
});

describe('hasAnyGenerationSwitch', () => {
  it('detects when every version is off', () => {
    expect(hasAnyGenerationSwitch(parseGenerationOptions({}))).toBe(false);
    expect(hasAnyGenerationSwitch(DEFAULT_GENERATION_SWITCHES)).toBe(true);
  });
});

describe('generation switches storage', () => {
  it('saves only the switches and loads them back', async () => {
    const store = memoryStore();
    const options = { ...parseGenerationOptions({ devFilled: true }), names: { a: 'b' } };
    await expect(saveGenerationSwitches(store, options)).resolves.toBe(true);
    expect(store.data['genOptionsV2']).toEqual({
      designerOutline: false,
      designerFilled: false,
      devOutline: false,
      devFilled: true,
    });
    await expect(loadGenerationSwitches(store)).resolves.toEqual(store.data['genOptionsV2']);
  });

  it('falls back to the defaults when the storage fails', async () => {
    const failing: KeyValueStore = {
      get: () => Promise.reject(new Error('boom')),
      set: () => Promise.reject(new Error('boom')),
    };
    await expect(loadGenerationSwitches(failing)).resolves.toEqual(DEFAULT_GENERATION_SWITCHES);
    await expect(saveGenerationSwitches(failing, DEFAULT_GENERATION_SWITCHES)).resolves.toBe(false);
  });
});
