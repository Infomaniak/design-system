import { globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Source scanner of the custom attributes shipped by the design system.
 *
 * Custom attributes (classes extending `CustomAttribute`) are registered as HTML attributes
 * (e.g. `<button esds-button>`), not as custom elements. As the custom elements manifest has no
 * notion of custom attributes, their HTML surface is documented on the class docblock with JSDoc
 * tags, which this scanner extracts to feed both the generated JSX typings and the CEM plugins:
 *
 * - `@host <elements>` (required): the native elements accepting the attribute, e.g.
 *   `@host button, a`. `*` means any element. Each element must be a key of
 *   `REACT_INTERFACE_BY_HOST_ELEMENT`, which drives the JSX augmentation.
 * - `@attr {<type>} <name> - <description>` (optional): an additional attribute accepted on the
 *   host elements. The type is optional; attributes without one are presence flags typed as
 *   `boolean`.
 * - `@value {<type>} - <description>` (optional): the value accepted by the attribute enabled by
 *   the class itself (e.g. `@value {'xs' | 'sm'} - Selects the text size`). Without it, the
 *   attribute is a presence flag used without value. The type may include the empty string when
 *   the bare attribute applies a styling of its own (e.g. the default size of the typography
 *   attributes).
 *
 * The scanner is synchronous so it can be used from the CEM analyzer configuration.
 */

/**
 * React attribute interface augmenting each host element, used by the JSX typings generation.
 *
 * Elements without a dedicated React interface (e.g. `<kbd>`) fall back to `HTMLAttributes`, which
 * widens the attribute to every element: the runtime validation remains the source of truth.
 */
export const REACT_INTERFACE_BY_HOST_ELEMENT = {
  '*': 'HTMLAttributes',
  a: 'AnchorHTMLAttributes',
  button: 'ButtonHTMLAttributes',
  kbd: 'HTMLAttributes',
} as const;

/**
 * A native element accepted as host of a custom attribute.
 */
export type HostElement = keyof typeof REACT_INTERFACE_BY_HOST_ELEMENT;

/**
 * An additional attribute documented on a custom attribute class with an `@attr` JSDoc tag.
 */
export interface CustomAttributeSourceAttribute {
  /**
   * Name of the attribute (e.g. `data-esds-button-type`).
   */
  readonly name: string;

  /**
   * Type of the attribute as declared in the JSDoc tag (e.g. `'primary' | 'secondary'`), or
   * `undefined` when the attribute is a presence flag (typed as `boolean`).
   */
  readonly type: string | undefined;

  /**
   * Description of the attribute.
   */
  readonly description: string;
}

/**
 * The value accepted by the attribute enabled by a custom attribute class itself, from its
 * `@value` JSDoc tag (e.g. the text size selected by `esds-body="md"`).
 */
export interface CustomAttributeValueSource {
  /**
   * Type of the value as declared in the JSDoc tag (e.g. `'xs' | 'sm' | 'md' | 'lg'`).
   */
  readonly type: string;

  /**
   * Description of the value.
   */
  readonly description: string;
}

/**
 * A custom attribute class declared in a `*.attr.ts` source file.
 */
export interface CustomAttributeSource {
  /**
   * Name of the class implementing the custom attribute (e.g. `EsdsButtonAttr`).
   */
  readonly className: string;

  /**
   * Name of the registered attribute (e.g. `esds-button`), as passed to
   * `AttributeRegistry.defineOptionally`.
   */
  readonly tagName: string;

  /**
   * Summary of the class, from its `@summary` JSDoc tag.
   */
  readonly summary: string;

  /**
   * Description of the class, from the free text of its docblock.
   */
  readonly description: string;

  /**
   * Native elements accepting the attribute, from its `@host` JSDoc tag. `*` means any element.
   */
  readonly hostElements: readonly HostElement[];

  /**
   * Additional attributes accepted on the host elements, from the `@attr` JSDoc tags.
   *
   * The attribute enabled by the class itself (e.g. `esds-button`) is not part of this list: it is
   * implied for every custom attribute.
   */
  readonly attributes: readonly CustomAttributeSourceAttribute[];

  /**
   * Value accepted by the attribute enabled by the class itself, from its `@value` JSDoc tag, or
   * `undefined` when the attribute is a presence flag (e.g. `esds-button`).
   */
  readonly value: CustomAttributeValueSource | undefined;
}

/* PARSING */

const DEFAULT_SRC_DIR: string = join(dirname(fileURLToPath(import.meta.url)), '../src');

const ATTR_SOURCES_GLOB = 'components/**/*.attr.ts';

const CLASS_PATTERN: RegExp =
  /\/\*\*((?:[^*]|\*(?!\/))*)\*\/\s*(?:export\s+)?(?:abstract\s+)?class\s+(\w+)/g;

const TAG_PATTERN: RegExp = /^@(\S+)[ \t]*(.*)$/;

const ATTR_TAG_PATTERN: RegExp = /^(?:\{(.+?)\}[ \t]+)?(\S+?)(?:[ \t]+-[ \t]+(.*))?$/;

const VALUE_TAG_PATTERN: RegExp = /^\{(.+?)\}(?:[ \t]+-[ \t]+(.*))?$/;

const DEFINE_CALL_PATTERN: RegExp = /define(?:Optionally)?\([ \t]*'([^']+)'/g;

const TAG_NAME_PATTERN: RegExp = /^[a-z]+(-[a-z\d]+)+$/;

const ATTRIBUTE_NAME_PATTERN: RegExp = /^[a-z][a-z0-9-]*$/;

interface DocblockTag {
  readonly tag: string;
  readonly text: string;
}

interface Docblock {
  readonly description: string;
  readonly tags: readonly DocblockTag[];
}

/**
 * Parses a JSDoc docblock into its free text and its `@tag` entries, stripping the leading
 * asterisks and associating continuation lines with the preceding tag.
 */
function parseDocblock(raw: string): Docblock {
  const lines: readonly string[] = raw
    .split('\n')
    .map((line) => line.replace(/^[ \t]*\*[ \t]?/, '').replace(/\s+$/, ''));

  const descriptionLines: string[] = [];
  const tags: DocblockTag[] = [];

  for (const line of lines) {
    const tagMatch: RegExpMatchArray | null = TAG_PATTERN.exec(line);

    if (tagMatch !== null) {
      tags.push({ tag: tagMatch[1]!, text: tagMatch[2] ?? '' });
    } else if (tags.length === 0) {
      if (line.length > 0) {
        descriptionLines.push(line);
      }
    } else if (line.length > 0) {
      const lastTag: DocblockTag = tags[tags.length - 1]!;
      tags[tags.length - 1] = { ...lastTag, text: `${lastTag.text}\n${line}` };
    }
  }

  return { description: descriptionLines.join('\n').trim(), tags };
}

/**
 * Parses the `@host` tag text (e.g. `button, a`) into host elements.
 */
function parseHostElements(
  text: string,
  filePath: string,
  className: string,
): readonly HostElement[] {
  const elements: readonly string[] = text
    .split(/[,\s]+/)
    .map((element) => element.trim())
    .filter((element) => element.length > 0);

  if (elements.length === 0) {
    throw new Error(`Missing host elements in the @host tag of ${className} (${filePath})`);
  }

  if (elements.includes('*') && elements.length > 1) {
    throw new Error(
      `The "*" host element of ${className} (${filePath}) must be used alone, got: ${elements.join(', ')}`,
    );
  }

  const hostElements: Set<HostElement> = new Set();

  for (const element of elements) {
    if (!(element in REACT_INTERFACE_BY_HOST_ELEMENT)) {
      throw new Error(
        `Unknown host element "${element}" in the @host tag of ${className} (${filePath}). ` +
          `Known elements: ${Object.keys(REACT_INTERFACE_BY_HOST_ELEMENT).join(', ')}`,
      );
    }

    hostElements.add(element as HostElement);
  }

  return [...hostElements].sort();
}

/**
 * Parses an `@attr` tag text (e.g. `{boolean} disabled - Disables the button`). Continuation lines
 * are appended to the description.
 */
function parseAttribute(
  text: string,
  filePath: string,
  className: string,
): CustomAttributeSourceAttribute {
  const [firstLine, ...continuationLines]: readonly string[] = text.split('\n');
  const match: RegExpMatchArray | null = ATTR_TAG_PATTERN.exec(firstLine ?? '');

  if (match === null || match[2] === undefined || !ATTRIBUTE_NAME_PATTERN.test(match[2]!)) {
    throw new Error(
      `Malformed @attr tag of ${className} (${filePath}): expected "@attr {<type>} <name> - <description>", got "@attr ${firstLine}"`,
    );
  }

  const description: string = [
    (match[3] ?? '').trim(),
    ...continuationLines.map((line) => line.trim()),
  ]
    .filter((part) => part.length > 0)
    .join('\n');

  return {
    name: match[2]!,
    type: match[1],
    description,
  };
}

/**
 * Parses a `@value` tag text (e.g. `{'xs' | 'sm'} - Selects the text size`). Continuation lines
 * are appended to the description.
 */
function parseValue(text: string, filePath: string, className: string): CustomAttributeValueSource {
  const [firstLine, ...continuationLines]: readonly string[] = text.split('\n');
  const match: RegExpMatchArray | null = VALUE_TAG_PATTERN.exec(firstLine ?? '');

  if (match === null) {
    throw new Error(
      `Malformed @value tag of ${className} (${filePath}): expected "@value {<type>} - <description>", got "@value ${firstLine}"`,
    );
  }

  const description: string = [
    (match[2] ?? '').trim(),
    ...continuationLines.map((line) => line.trim()),
  ]
    .filter((part) => part.length > 0)
    .join('\n');

  return {
    type: match[1]!,
    description,
  };
}

/**
 * Parses every custom attribute class declared in a `*.attr.ts` source.
 */
function parseCustomAttributeSources(
  source: string,
  filePath: string,
): readonly CustomAttributeSource[] {
  const sources: CustomAttributeSource[] = [];
  const classMatches: readonly RegExpExecArray[] = [...source.matchAll(CLASS_PATTERN)];

  for (const [index, classMatch] of classMatches.entries()) {
    const className: string = classMatch[2]!;

    if (!className.endsWith('Attr')) {
      throw new Error(
        `Custom attribute classes must be named with an "Attr" suffix, got "${className}" (${filePath})`,
      );
    }

    // The attribute registration is searched within the class body only, i.e. up to the next class
    // declaration of the file.
    const classEnd: number = classMatches[index + 1]?.index ?? source.length;
    const classBody: string = source.slice(classMatch.index ?? 0, classEnd);
    const defineCalls: readonly RegExpMatchArray[] = [...classBody.matchAll(DEFINE_CALL_PATTERN)];

    if (defineCalls.length !== 1) {
      throw new Error(
        `Expected exactly one attribute registration in ${className} (${filePath}), got ${defineCalls.length}`,
      );
    }

    const tagName: string = defineCalls[0]![1]!;

    if (!TAG_NAME_PATTERN.test(tagName)) {
      throw new Error(
        `Invalid attribute name ${JSON.stringify(tagName)} in ${className} (${filePath}): expected dash-case`,
      );
    }

    const docblock: Docblock = parseDocblock(classMatch[1]!);
    let summary: string = '';
    let elementName: string | undefined;
    let hostElements: readonly HostElement[] | undefined;
    let value: CustomAttributeValueSource | undefined;
    const attributes: CustomAttributeSourceAttribute[] = [];

    for (const { tag, text } of docblock.tags) {
      if (tag === 'summary') {
        summary = text.trim();
      } else if (tag === 'element') {
        elementName = text.trim();
      } else if (tag === 'host') {
        hostElements = parseHostElements(text, filePath, className);
      } else if (tag === 'attr') {
        attributes.push(parseAttribute(text, filePath, className));
      } else if (tag === 'value') {
        value = parseValue(text, filePath, className);
      }
    }

    if (hostElements === undefined) {
      throw new Error(`Missing @host JSDoc tag on ${className} (${filePath})`);
    }

    if (elementName !== undefined && elementName !== tagName) {
      throw new Error(
        `The @element tag of ${className} (${filePath}) declares ${JSON.stringify(elementName)} ` +
          `but the class registers ${JSON.stringify(tagName)}`,
      );
    }

    const attributeNames: readonly string[] = attributes.map((attribute) => attribute.name);

    if (attributeNames.includes(tagName)) {
      throw new Error(
        `The @attr tags of ${className} (${filePath}) must not document the attribute enabled by the class itself (${tagName})`,
      );
    }

    sources.push({
      className,
      tagName,
      summary,
      description: docblock.description,
      hostElements,
      attributes,
      value,
    });
  }

  return sources;
}

/* SCANNING */

/**
 * Scans every `*.attr.ts` source of the components and parses the custom attribute classes they
 * declare, sorted by class name.
 *
 * @param options.srcDir - Directory to scan instead of the components `src` directory (tests).
 * @returns The parsed custom attribute sources.
 * @throws Error when a source is malformed (see the parsing rules in the module docblock).
 */
export function scanCustomAttributeSources(
  options: { readonly srcDir?: string } = {},
): readonly CustomAttributeSource[] {
  const srcDir: string = options.srcDir ?? DEFAULT_SRC_DIR;
  const files: readonly string[] = globSync(ATTR_SOURCES_GLOB, { cwd: srcDir }).sort();
  const sources: CustomAttributeSource[] = [];

  for (const file of files) {
    const content: string = readFileSync(join(srcDir, file), 'utf8');

    sources.push(...parseCustomAttributeSources(content, file));
  }

  return sources.sort((a, b) => a.className.localeCompare(b.className));
}
