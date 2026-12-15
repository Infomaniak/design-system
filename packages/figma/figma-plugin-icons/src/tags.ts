import {
  LUCIDE_CATEGORY_INDEX,
  LUCIDE_CATEGORY_VOCAB,
  LUCIDE_TAG_INDEX,
  LUCIDE_TAG_VOCAB,
} from './lucide-data.ts';
import { baseIconName, suggestIconName } from './naming.ts';
import { normalizeTag, parseTags, TAGS_MAX, TAGS_MIN } from './tag-format.ts';

/*
 * Tag suggestions for generated icons, from a curated synonyms dictionary and the
 * Lucide icon metadata. The UI shows them in one editable field per icon, shared
 * by all its generated versions (see `tag-format.ts` for the description format).
 */

const TAG_NOISE_WORDS: readonly string[] = [
  'a',
  'an',
  'and',
  'the',
  'of',
  'to',
  'in',
  'on',
  'by',
  'for',
  'with',
];

/** Shape words only describe the container: never expanded into synonyms. */
const TAG_SHAPE_WORDS: readonly string[] = [
  'circle',
  'square',
  'triangle',
  'octagon',
  'hexagon',
  'diamond',
  'rectangle',
  'round',
];

/** Tags used by more Lucide icons than this say nothing specific. */
const RELATED_TAGS_MAX_DOCUMENT_FREQUENCY = 60;

const TAG_SYNONYMS: ReadonlyMap<string, readonly string[]> = new Map(
  Object.entries({
    add: ['new', 'create', 'plus', 'insert'],
    plus: ['add', 'new', 'create', 'more', 'increase'],
    minus: ['remove', 'subtract', 'decrease', 'less', 'reduce'],
    check: ['done', 'validate', 'confirm', 'success', 'ok', 'tick', 'complete'],
    x: ['close', 'dismiss', 'cancel', 'remove', 'clear', 'delete'],
    cross: ['close', 'dismiss', 'cancel', 'remove', 'clear', 'delete', 'x'],
    close: ['dismiss', 'cancel', 'exit', 'x'],
    info: ['information', 'help', 'about', 'details', 'tooltip', 'notice', 'assistance', 'faq'],
    help: ['support', 'question', 'faq', 'assistance', 'info'],
    question: ['help', 'support', 'faq', 'ask', 'unknown'],
    warning: ['alert', 'caution', 'danger', 'attention', 'error'],
    alert: ['warning', 'caution', 'attention', 'notification'],
    error: ['problem', 'issue', 'failure', 'warning', 'danger'],
    alarm: ['alert', 'reminder', 'wake', 'ring', 'timer'],
    clock: ['time', 'hour', 'schedule', 'watch', 'timer'],
    time: ['clock', 'hour', 'schedule', 'duration'],
    timer: ['countdown', 'stopwatch', 'time', 'duration'],
    calendar: ['date', 'event', 'schedule', 'agenda', 'planning', 'day'],
    bell: ['notification', 'alert', 'reminder', 'ring'],
    notification: ['bell', 'alert', 'reminder', 'badge'],
    arrow: ['direction', 'navigation', 'pointer', 'move'],
    chevron: ['arrow', 'caret', 'navigation', 'expand', 'collapse'],
    up: ['top', 'ascend', 'north', 'upload'],
    down: ['bottom', 'descend', 'south', 'download'],
    left: ['back', 'previous', 'west'],
    right: ['next', 'forward', 'east'],
    search: ['find', 'magnifier', 'lookup', 'explore', 'zoom'],
    zoom: ['magnifier', 'scale', 'enlarge', 'search'],
    user: ['person', 'profile', 'account', 'avatar', 'member'],
    users: ['people', 'group', 'team', 'members', 'community'],
    mail: ['email', 'message', 'inbox', 'letter', 'envelope', 'contact'],
    email: ['mail', 'message', 'inbox', 'letter', 'envelope'],
    send: ['submit', 'share', 'forward', 'paper-plane'],
    message: ['chat', 'conversation', 'comment', 'bubble', 'talk'],
    chat: ['message', 'conversation', 'comment', 'bubble', 'talk'],
    comment: ['message', 'feedback', 'discussion', 'bubble'],
    phone: ['call', 'contact', 'telephone', 'mobile'],
    trash: ['delete', 'remove', 'bin', 'garbage', 'discard'],
    delete: ['remove', 'trash', 'bin', 'erase'],
    edit: ['modify', 'write', 'update', 'change', 'pencil'],
    pencil: ['edit', 'write', 'draw', 'modify'],
    pen: ['edit', 'write', 'draw', 'sign'],
    settings: ['preferences', 'configuration', 'options', 'gear', 'cog'],
    gear: ['settings', 'preferences', 'configuration', 'cog'],
    home: ['house', 'main', 'dashboard', 'start'],
    heart: ['like', 'favorite', 'love', 'health'],
    star: ['favorite', 'rating', 'bookmark', 'highlight'],
    bookmark: ['save', 'favorite', 'tag', 'read-later'],
    tag: ['label', 'category', 'price', 'badge'],
    lock: ['secure', 'security', 'private', 'password', 'protect'],
    unlock: ['open', 'access', 'unsecure', 'public'],
    key: ['password', 'access', 'security', 'credential'],
    shield: ['security', 'protection', 'safe', 'defense'],
    eye: ['view', 'visible', 'show', 'see', 'preview'],
    off: ['disabled', 'hidden', 'inactive'],
    file: ['document', 'page', 'paper', 'doc'],
    document: ['file', 'page', 'paper', 'doc'],
    folder: ['directory', 'files', 'storage', 'organize'],
    archive: ['box', 'storage', 'store', 'backup', 'old'],
    box: ['package', 'archive', 'storage', 'container'],
    download: ['save', 'get', 'import', 'fetch'],
    upload: ['send', 'export', 'publish', 'import'],
    share: ['send', 'forward', 'export', 'social'],
    link: ['chain', 'url', 'hyperlink', 'connect'],
    external: ['open', 'new-tab', 'outside', 'redirect'],
    copy: ['duplicate', 'clone', 'paste', 'clipboard'],
    image: ['picture', 'photo', 'media', 'gallery'],
    photo: ['picture', 'image', 'camera', 'gallery'],
    camera: ['photo', 'picture', 'capture', 'snapshot'],
    video: ['movie', 'film', 'media', 'recording'],
    play: ['start', 'run', 'media', 'resume'],
    pause: ['hold', 'wait', 'media', 'break'],
    stop: ['end', 'halt', 'media', 'finish'],
    mic: ['microphone', 'audio', 'record', 'voice'],
    microphone: ['mic', 'audio', 'record', 'voice'],
    volume: ['sound', 'audio', 'speaker', 'loud'],
    music: ['audio', 'song', 'sound', 'note'],
    cloud: ['storage', 'sync', 'online', 'weather'],
    sync: ['refresh', 'update', 'synchronize', 'reload'],
    refresh: ['reload', 'update', 'sync', 'retry'],
    filter: ['sort', 'refine', 'funnel', 'options'],
    sort: ['order', 'arrange', 'filter'],
    menu: ['navigation', 'hamburger', 'list', 'options'],
    list: ['items', 'menu', 'bullet', 'todo'],
    grid: ['layout', 'apps', 'tiles', 'table'],
    align: ['alignment', 'layout', 'position', 'arrange'],
    vertical: ['column', 'layout'],
    horizontal: ['row', 'layout'],
    start: ['beginning', 'left', 'top'],
    end: ['finish', 'right', 'bottom'],
    center: ['middle', 'centre'],
    cart: ['shopping', 'basket', 'buy', 'ecommerce', 'checkout'],
    card: ['payment', 'credit', 'bank', 'pay'],
    wallet: ['payment', 'money', 'finance'],
    globe: ['world', 'internet', 'web', 'language', 'international'],
    map: ['location', 'place', 'navigation', 'directions'],
    pin: ['location', 'place', 'marker', 'gps', 'address'],
    location: ['place', 'pin', 'gps', 'address', 'map'],
    sun: ['light', 'day', 'brightness', 'theme', 'weather'],
    moon: ['dark', 'night', 'theme', 'sleep'],
    print: ['printer', 'paper', 'document'],
    save: ['disk', 'store', 'keep', 'floppy'],
    login: ['sign-in', 'enter', 'access', 'connect'],
    logout: ['sign-out', 'exit', 'leave', 'disconnect'],
    maximize: ['fullscreen', 'expand', 'enlarge'],
    minimize: ['shrink', 'collapse', 'reduce'],
    expand: ['open', 'grow', 'more', 'maximize'],
    collapse: ['close', 'shrink', 'less', 'minimize'],
    wifi: ['network', 'internet', 'wireless', 'connection'],
    battery: ['power', 'charge', 'energy'],
    circle: ['round'],
    square: ['box'],
    more: ['options', 'menu', 'ellipsis', 'overflow'],
    dots: ['more', 'options', 'menu', 'ellipsis'],
  }),
);

// ---------------------------------------------------------------------------
// Lucide data (lazily unpacked)
// ---------------------------------------------------------------------------

/** Unpack `icon:idx,idx;...` entries (base-36 indexes into a `|`-separated vocabulary). */
export function unpackIndex(vocabulary: string, index: string): Map<string, string[]> {
  const words = vocabulary.split('|');
  const result = new Map<string, string[]>();
  for (const entry of index.split(';')) {
    const separator = entry.indexOf(':');
    if (separator < 0) {
      continue;
    }
    const ids = entry.slice(separator + 1);
    result.set(
      entry.slice(0, separator),
      ids ? ids.split(',').map((id) => words[Number.parseInt(id, 36)] ?? '') : [],
    );
  }
  return result;
}

let lucideTagsCache: Map<string, string[]> | null = null;
let lucideCategoriesCache: Map<string, string[]> | null = null;
let lucideTagFrequencyCache: Map<string, number> | null = null;

function lucideTagMap(): Map<string, string[]> {
  lucideTagsCache ??= unpackIndex(LUCIDE_TAG_VOCAB, LUCIDE_TAG_INDEX);
  return lucideTagsCache;
}

/** Tags of the Lucide icon with this name (empty when there is none). */
export function lucideTags(name: string): string[] {
  return [...(lucideTagMap().get(name) ?? [])];
}

/** Categories of the Lucide icon with this name (e.g. `food-beverage`). */
export function lucideCategories(name: string): string[] {
  lucideCategoriesCache ??= unpackIndex(LUCIDE_CATEGORY_VOCAB, LUCIDE_CATEGORY_INDEX);
  return [...(lucideCategoriesCache.get(name) ?? [])];
}

/** Number of Lucide icons using each tag. */
function lucideTagFrequency(): Map<string, number> {
  if (!lucideTagFrequencyCache) {
    lucideTagFrequencyCache = new Map();
    for (const tags of lucideTagMap().values()) {
      for (const tag of tags) {
        lucideTagFrequencyCache.set(tag, (lucideTagFrequencyCache.get(tag) ?? 0) + 1);
      }
    }
  }
  return lucideTagFrequencyCache;
}

/**
 * Tags that often appear together with the given ones across Lucide icons
 * (e.g. fruit + food → healthy, snack, produce…). Very common tags are ignored.
 */
function relatedTags(
  baseTags: readonly string[],
  exclude: readonly string[],
  limit: number,
): string[] {
  const frequency = lucideTagFrequency();
  const isSpecific = (tag: string): boolean => {
    const count = frequency.get(tag) ?? 0;
    return count > 0 && count <= RELATED_TAGS_MAX_DOCUMENT_FREQUENCY;
  };
  const base = baseTags.filter(isSpecific);
  if (base.length === 0) {
    return [];
  }

  const scores = new Map<string, number>();
  for (const tags of lucideTagMap().values()) {
    const shared = base.filter((tag) => tags.includes(tag)).length;
    if (shared === 0) {
      continue;
    }
    for (const tag of tags) {
      if (exclude.includes(tag) || tag.includes('-') || !isSpecific(tag)) {
        continue;
      }
      scores.set(tag, (scores.get(tag) ?? 0) + shared);
    }
  }

  return [...scores.entries()]
    .filter(([, score]) => score >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag);
}

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

/**
 * Suggest 10 to 12 tags for an icon name. The words of the name never become
 * tags themselves: the name is already searchable, tags add context around it.
 *
 * Sources, by priority (stop at the maximum):
 *   0. the existing tags of the source (`seed`), kept first,
 *   1. for each word, in turn (so every concept is represented): the synonyms
 *      dictionary, then the Lucide tags of the icon named like that word, kept
 *      only when the full icon's Lucide tags confirm them,
 *   2. the full icon's Lucide tags (when the name is a Lucide icon).
 * Then, only while under the minimum:
 *   3. tags often used together with these ones on other Lucide icons,
 *   4. dictionary synonyms of the tags already picked,
 *   5. Lucide categories (`food-beverage` → food, beverage),
 *   6. same as 3, from every tag picked so far (broader),
 *   7. multi-word tags (`wake-up`).
 */
export function suggestTags(
  iconName: string,
  seed: readonly string[] = [],
  extraNameWords: readonly string[] = [],
): string[] {
  const words = iconName
    .split('-')
    .filter((word) => word.length > 0 && !/^\d+$/.test(word) && !TAG_NOISE_WORDS.includes(word));
  const nameWords = [...iconName.split('-'), iconName, ...extraNameWords];
  const tags: string[] = [];
  /** Multi-word tags, only used while still under the minimum. */
  const deferred: string[] = [];

  const add = (raw: string, allowCompound = false): void => {
    const tag = normalizeTag(raw);
    if (
      tag.length < 2 ||
      !/[a-z]/.test(tag) ||
      tags.includes(tag) ||
      tags.length >= TAGS_MAX ||
      nameWords.includes(tag)
    ) {
      return;
    }
    if (!allowCompound && tag.includes('-')) {
      if (!deferred.includes(tag)) {
        deferred.push(tag);
      }
      return;
    }
    tags.push(tag);
  };

  // 0. Tags already on the source.
  for (const raw of seed) {
    const tag = normalizeTag(raw);
    if (tag && !tags.includes(tag) && tags.length < TAGS_MAX) {
      tags.push(tag);
    }
  }

  // 1. One group per concept, consumed round-robin.
  const full = lucideTags(iconName);
  const confirmedByFull = (candidates: string[]): string[] =>
    full.length > 0 ? candidates.filter((tag) => full.includes(tag)) : candidates;
  const groups: string[][] = [];
  // Multi-word Lucide sub-icons first ("alarm-clock" in "alarm-clock-check").
  for (let start = 0; start < words.length; start++) {
    for (let end = words.length; end > start + 1; end--) {
      const sub = words.slice(start, end).join('-');
      if (sub === iconName) {
        continue;
      }
      const subTags = lucideTags(sub);
      if (subTags.length > 0) {
        groups.push(confirmedByFull(subTags));
      }
    }
  }
  for (const word of words) {
    if (TAG_SHAPE_WORDS.includes(word)) {
      continue;
    }
    // Curated synonyms first. A word's own Lucide icon can carry visual tags
    // (e.g. "info" looks like a letter: alphabet, font…), so its Lucide tags are
    // used only when confirmed by the full icon, or when the word has no synonyms.
    const synonyms = TAG_SYNONYMS.get(word) ?? [];
    let wordTags = lucideTags(word);
    if (full.length > 0) {
      wordTags = wordTags.filter((tag) => full.includes(tag));
    } else if (synonyms.length > 0) {
      wordTags = [];
    }
    groups.push([...synonyms, ...wordTags]);
  }
  let progressed = true;
  while (tags.length < TAGS_MAX && progressed) {
    progressed = false;
    for (const group of groups) {
      if (tags.length >= TAGS_MAX) {
        break;
      }
      const next = group.shift();
      if (next !== undefined) {
        add(next);
        progressed = true;
      }
    }
  }

  // 2. Full icon Lucide tags.
  for (const tag of full) {
    add(tag);
  }

  // 3. Tags used together with these ones on other Lucide icons. Name words are
  // ambiguous ("air" is also a zodiac element), so the icon's own Lucide tags are
  // preferred when it has some.
  if (tags.length < TAGS_MIN) {
    const relatedBase = full.length > 0 ? full.map(normalizeTag) : [...tags];
    for (const tag of relatedTags(relatedBase, [...tags, ...TAG_SHAPE_WORDS], TAGS_MIN)) {
      if (tags.length >= TAGS_MIN) {
        break;
      }
      add(tag);
    }
  }

  // 4. Dictionary synonyms of the tags already picked.
  for (const picked of [...tags]) {
    if (tags.length >= TAGS_MIN) {
      break;
    }
    if (TAG_SHAPE_WORDS.includes(picked)) {
      continue;
    }
    for (const synonym of TAG_SYNONYMS.get(picked) ?? []) {
      if (tags.length >= TAGS_MIN) {
        break;
      }
      add(synonym);
    }
  }

  // 5. Lucide categories.
  let categories = lucideCategories(iconName);
  if (categories.length === 0) {
    categories = words
      .filter((word) => !TAG_SHAPE_WORDS.includes(word))
      .flatMap((word) => lucideCategories(word));
  }
  for (const category of categories) {
    for (const part of category.split('-')) {
      if (tags.length < TAGS_MIN) {
        add(part);
      }
    }
  }

  // 6. Broader related tags, from every tag picked so far.
  if (tags.length < TAGS_MIN && full.length > 0) {
    for (const tag of relatedTags([...tags], [...tags, ...TAG_SHAPE_WORDS], TAGS_MIN)) {
      if (tags.length >= TAGS_MIN) {
        break;
      }
      add(tag);
    }
  }

  // 7. Multi-word tags as a last resort.
  for (const tag of deferred) {
    if (tags.length >= TAGS_MIN) {
      break;
    }
    add(tag, true);
  }

  return tags;
}

/**
 * Initial tags shown in the UI for a source node: its existing `#tags` first,
 * completed up to the minimum with suggestions. Lucide lookups use the cleaned
 * source name (`eye-off`); the words of the suggested name (`slash`) are excluded too.
 */
export function initialTags(sourceName: string, sourceDescription: string): string[] {
  const existing = parseTags(sourceDescription, true);
  if (existing.length >= TAGS_MIN) {
    return existing;
  }
  const suggestedName = suggestIconName(sourceName);
  return suggestTags(baseIconName(sourceName), existing, [
    ...suggestedName.split('-'),
    suggestedName,
  ]);
}
