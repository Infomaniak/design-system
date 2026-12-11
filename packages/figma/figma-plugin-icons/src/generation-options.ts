import type { KeyValueStore } from './stroke-config.ts';

/**
 * Which versions of each icon to generate:
 * - designer: a ComponentSet 16 → 40px with vectorized glyphs, Outline and/or Filled rows,
 * - dev: single 24px components with live (editable) strokes, Outline and/or Filled.
 */
export interface GenerationSwitches {
  readonly designerOutline: boolean;
  readonly designerFilled: boolean;
  readonly devOutline: boolean;
  readonly devFilled: boolean;
}

export const GENERATION_SWITCH_KEYS = [
  'designerOutline',
  'designerFilled',
  'devOutline',
  'devFilled',
] as const satisfies readonly (keyof GenerationSwitches)[];

/** Outline versions on, Filled versions off. */
export const DEFAULT_GENERATION_SWITCHES: GenerationSwitches = {
  designerOutline: true,
  designerFilled: false,
  devOutline: true,
  devFilled: false,
};

/** Options sent by the UI with each `generate` message. */
export interface GenerationOptions extends GenerationSwitches {
  /** Names typed in the UI (without the `esds/icon/` prefix), keyed by source node id. */
  readonly names: Readonly<Record<string, string>>;
  /** Tags typed in the UI (`#a #b ...`), keyed by source node id. */
  readonly tags: Readonly<Record<string, string>>;
}

export const DEFAULT_GENERATION_OPTIONS: GenerationOptions = {
  ...DEFAULT_GENERATION_SWITCHES,
  names: {},
  tags: {},
};

const STORAGE_KEY = 'genOptionsV2';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseStringRecord(value: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (isRecord(value)) {
    for (const [key, entry] of Object.entries(value)) {
      if (typeof entry === 'string') {
        result[key] = entry;
      }
    }
  }
  return result;
}

/**
 * Parse switches from an unknown value, using `fallback` for every missing or
 * non-boolean switch.
 */
export function parseGenerationSwitches(
  value: unknown,
  fallback: GenerationSwitches = DEFAULT_GENERATION_SWITCHES,
): GenerationSwitches {
  const record = isRecord(value) ? value : {};
  const pick = (key: keyof GenerationSwitches): boolean => {
    const raw = record[key];
    return typeof raw === 'boolean' ? raw : fallback[key];
  };
  return {
    designerOutline: pick('designerOutline'),
    designerFilled: pick('designerFilled'),
    devOutline: pick('devOutline'),
    devFilled: pick('devFilled'),
  };
}

/**
 * Parse the options of a `generate` message. A switch is on only when it is
 * explicitly `true` (an omitted switch is off). Invalid names/tags are dropped.
 */
export function parseGenerationOptions(value: unknown): GenerationOptions {
  const record = isRecord(value) ? value : {};
  return {
    designerOutline: record['designerOutline'] === true,
    designerFilled: record['designerFilled'] === true,
    devOutline: record['devOutline'] === true,
    devFilled: record['devFilled'] === true,
    names: parseStringRecord(record['names']),
    tags: parseStringRecord(record['tags']),
  };
}

export function pickGenerationSwitches(options: GenerationSwitches): GenerationSwitches {
  return {
    designerOutline: options.designerOutline,
    designerFilled: options.designerFilled,
    devOutline: options.devOutline,
    devFilled: options.devFilled,
  };
}

export function hasAnyGenerationSwitch(switches: GenerationSwitches): boolean {
  return GENERATION_SWITCH_KEYS.some((key) => switches[key]);
}

/** Load the switches remembered for this user (defaults when nothing valid is stored). */
export async function loadGenerationSwitches(store: KeyValueStore): Promise<GenerationSwitches> {
  try {
    return parseGenerationSwitches(await store.get(STORAGE_KEY));
  } catch {
    return { ...DEFAULT_GENERATION_SWITCHES };
  }
}

/** Remember the switches for this user. Returns `false` when the storage write failed. */
export async function saveGenerationSwitches(
  store: KeyValueStore,
  switches: GenerationSwitches,
): Promise<boolean> {
  try {
    await store.set(STORAGE_KEY, pickGenerationSwitches(switches));
    return true;
  } catch {
    return false;
  }
}
