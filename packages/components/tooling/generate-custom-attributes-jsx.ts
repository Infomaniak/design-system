import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { format, resolveConfig } from 'prettier';
import {
  REACT_INTERFACE_BY_HOST_ELEMENT,
  scanCustomAttributeSources,
  type CustomAttributeSource,
  type CustomAttributeSourceAttribute,
} from '../cem/custom-attribute-sources.ts';

/**
 * Generates the JSX typings of the custom attributes shipped by the design system into
 * `src/custom-attributes-jsx.generated.ts`, from the sources scanned by
 * `scanCustomAttributeSources` (see `cem/custom-attribute-sources.ts`).
 *
 * The generated file is a build-time artifact: it is gitignored, regenerated on install and
 * build (see the `generate:sources` and `build:manual` scripts), and exported by the generated
 * `src/public-api.ts`, so it ships in the published types without ever being committed.
 */

const TOOLING_DIR: string = dirname(fileURLToPath(import.meta.url));

const OUTPUT_FILE: string = join(TOOLING_DIR, '../src/custom-attributes-jsx.generated.ts');

/* RENDERING */

const HEADER = `/**
 * JSX typings of the custom attributes shipped by the design system.
 *
 * AUTO-GENERATED from the \`*.attr.ts\` sources — do not edit by hand. Regenerate with
 * \`yarn generate:custom-attributes-jsx\` (runs on install and build).
 *
 * Custom attributes (classes extending \`CustomAttribute\`) are HTML attributes applied to native
 * elements (e.g. \`<button esds-button>\`), not custom element tags. As the custom elements manifest
 * has no notion of custom attributes, they are excluded from the generated element typings, and
 * their JSX typings are generated here from the \`@host\`, \`@attr\` and \`@value\` JSDoc tags of their
 * classes, mirroring the runtime validation performed by each custom attribute.
 *
 * NOTE: React 19 drops boolean-valued unknown attributes (unless \`data-\`/\`aria-\` prefixed), so
 * presence attributes are typed as \`'' | undefined\`: pass them as empty strings in JSX (e.g.
 * \`esds-button=""\`). Attributes natively typed as booleans by React (e.g. \`disabled\` on
 * \`<button>\`) keep their boolean typing, widened with the empty-string form for the hosts where
 * it is not natively boolean (e.g. \`disabled=""\` on anchors). Attributes documented with a value
 * (via a \`@value\` tag, e.g. \`esds-body\`) are typed with their documented union instead (e.g.
 * \`esds-body="md"\`).
 *
 * NOTE: only React is covered for now. The file is part of the public API, so the module
 * augmentations are applied to any consumer importing \`@infomaniak-design-system/components\`.
 */
import type {} from 'react';
`;

const REACT_AUGMENTATION_NOTE = `/* REACT AUGMENTATION */

// NOTE: the attribute interfaces of React 19 live in the \`React\` namespace (\`React.ButtonHTMLAttributes\`…),
// not in the \`React.JSX\` namespace: the augmentation must not be nested in a \`namespace JSX\` block,
// otherwise it would merge into phantom interfaces no JSX element references.
/* eslint-disable @typescript-eslint/no-unused-vars -- the augmented interfaces must re-declare React's
type parameters for the declarations to merge, even though they only add members through \`extends\` */
declare module 'react' {
`;

const REACT_AUGMENTATION_SUFFIX = `}

/* eslint-enable @typescript-eslint/no-unused-vars */
`;

/**
 * Escapes a description so it can be embedded in a generated JSDoc comment.
 */
function escapeJsDoc(description: string): string {
  return description.replace(/\*\//g, '*\\/');
}

/**
 * Converts a dash-case name to PascalCase (e.g. `button-type` -> `ButtonType`).
 */
function toPascalCase(name: string): string {
  return name
    .split('-')
    .map((segment) =>
      segment.length > 0 ? segment.charAt(0).toUpperCase() + segment.slice(1) : segment,
    )
    .join('');
}

/**
 * Derives the interface name of a custom attribute (e.g. `EsdsButtonAttr` -> `EsdsButtonAttributes`).
 */
function toInterfaceName(className: string): string {
  return `${className.replace(/Attr$/, '')}Attributes`;
}

/**
 * Derives the name of the exported union type of a `data-esds-*` attribute
 * (e.g. `data-esds-button-type` -> `EsdsButtonType`), or `undefined` when the attribute has no
 * exported type.
 */
function toTypeAliasName(attribute: CustomAttributeSourceAttribute): string | undefined {
  if (attribute.type === undefined || !attribute.name.startsWith('data-esds-')) {
    return undefined;
  }

  return `Esds${toPascalCase(attribute.name.slice('data-esds-'.length))}`;
}

/**
 * Builds the phrase describing the host elements of a custom attribute
 * (e.g. "`<a>` and `<button>` elements").
 */
function toHostsPhrase(hostElements: readonly string[]): string {
  if (hostElements.length === 1 && hostElements[0] === '*') {
    return 'any element';
  }

  const names: readonly string[] = hostElements.map((hostElement) =>
    hostElement === '*' ? 'any element' : `\`<${hostElement}>\``,
  );

  if (names.length === 1) {
    return `${names[0]} element`;
  }

  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]!} elements`;
}

/**
 * Collects the exported union types of the attributes declaring one (see `toTypeAliasName`),
 * sorted by alias name.
 *
 * @throws Error when two attributes derive the same alias, or when an alias collides with an
 * interface name.
 */
function collectTypeAliases(
  sources: readonly CustomAttributeSource[],
): ReadonlyMap<string, { readonly attributeName: string; readonly type: string }> {
  const interfaceNames: readonly string[] = sources.map((source) =>
    toInterfaceName(source.className),
  );
  const aliases: Map<string, { readonly attributeName: string; readonly type: string }> = new Map();

  for (const source of sources) {
    for (const attribute of source.attributes) {
      const alias: string | undefined = toTypeAliasName(attribute);

      if (alias === undefined) {
        continue;
      }

      if (aliases.has(alias)) {
        throw new Error(
          `The attributes ${aliases.get(alias)!.attributeName} and ${attribute.name} both derive the ` +
            `"${alias}" type alias`,
        );
      }

      if (interfaceNames.includes(alias)) {
        throw new Error(
          `The attribute ${attribute.name} derives the "${alias}" type alias, colliding with an ` +
            'interface name',
        );
      }

      aliases.set(alias, { attributeName: attribute.name, type: attribute.type! });
    }
  }

  return new Map([...aliases.entries()].sort(([aliasA], [aliasB]) => aliasA.localeCompare(aliasB)));
}

/**
 * Groups the custom attribute interfaces by the React interface augmenting them, sorted by React
 * interface name (e.g. `ButtonHTMLAttributes` -> `[EsdsButtonAttributes, …]`).
 */
function collectReactInterfaceExtensions(
  sources: readonly CustomAttributeSource[],
): ReadonlyMap<string, readonly string[]> {
  const extensions: Map<string, Set<string>> = new Map();

  for (const source of sources) {
    const interfaceName: string = toInterfaceName(source.className);

    for (const hostElement of source.hostElements) {
      const reactInterface: string = REACT_INTERFACE_BY_HOST_ELEMENT[hostElement]!;
      const interfaceNames: Set<string> = extensions.get(reactInterface) ?? new Set();

      interfaceNames.add(interfaceName);
      extensions.set(reactInterface, interfaceNames);
    }
  }

  return new Map(
    [...extensions.entries()].map(([reactInterface, interfaceNames]) => [
      reactInterface,
      [...interfaceNames].sort(),
    ]),
  );
}

/**
 * Maps a scanned attribute type to its React surface type:
 *
 * - presence attributes (no documented type) are typed as the empty string, because React 19 drops
 *   boolean-valued unknown attributes (see the generated file header note);
 * - attributes documented as `boolean` are native boolean attributes: the native typing is
 *   preserved and widened with the empty-string form for the hosts where the attribute is not
 *   natively boolean (e.g. `disabled=""` on anchors).
 */
function toReactAttributeType(type: string | undefined): string {
  if (type === undefined) {
    return "''";
  }

  return type === 'boolean' ? "boolean | ''" : type;
}

/**
 * Builds the JSDoc comment of a rendered attribute member, appending the JSX idiom to presence
 * attributes so the empty-string form is discoverable on hover.
 */
function renderAttributeMemberDoc(description: string, name: string, isPresence: boolean): string {
  const escapedDescription: string = escapeJsDoc(description);
  const presenceHint: string = isPresence
    ? ` Presence attribute: pass an empty string in JSX (\`${name}=""\`).`
    : '';

  return `  /** ${escapedDescription}${presenceHint} */`;
}

/**
 * Renders the attributes surface section of a custom attribute (its interface).
 */
function renderAttributeInterface(source: CustomAttributeSource): string {
  const tagAttributeType: string | undefined = source.value?.type;
  const tagDescription: string =
    source.value === undefined
      ? `Applies the \`${source.tagName}\` custom attribute.`
      : `Applies the \`${source.tagName}\` custom attribute. ${source.value.description}`;

  const members: readonly string[] = [
    renderAttributeMemberDoc(tagDescription, source.tagName, tagAttributeType === undefined),
    `  '${source.tagName}'?: ${toReactAttributeType(tagAttributeType)} | undefined;`,
    ...source.attributes.flatMap((attribute: CustomAttributeSourceAttribute): readonly string[] => [
      renderAttributeMemberDoc(attribute.description, attribute.name, attribute.type === undefined),
      `  '${attribute.name}'?: ${toReactAttributeType(attribute.type)} | undefined;`,
    ]),
  ];

  return [
    '/**',
    ` * Attributes contributed by the \`${source.tagName}\` custom attribute, accepted by ` +
      `${toHostsPhrase(source.hostElements)}.`,
    ' */',
    `export interface ${toInterfaceName(source.className)} {`,
    ...members,
    '}',
  ].join('\n');
}

/**
 * Renders the JSX typings of the custom attributes from their parsed sources.
 *
 * @param sources - The custom attribute sources (see `scanCustomAttributeSources`).
 * @returns The raw (unformatted) content of `src/custom-attributes-jsx.generated.ts`.
 * @throws Error when no source is found, or when derived names collide (see `collectTypeAliases`).
 */
export function renderCustomAttributesJsx(sources: readonly CustomAttributeSource[]): string {
  if (sources.length === 0) {
    throw new Error('No custom attribute sources found: check the scanned directory');
  }

  const sections: string[] = [HEADER];

  const typeAliases: ReadonlyMap<
    string,
    { readonly attributeName: string; readonly type: string }
  > = collectTypeAliases(sources);

  if (typeAliases.size > 0) {
    sections.push(
      [
        '/* ATTRIBUTE TYPES */',
        '',
        ...[...typeAliases.entries()].flatMap(
          ([alias, { attributeName, type }]): readonly string[] => [
            '/**',
            ` * Applicable values of the \`${attributeName}\` attribute.`,
            ' */',
            `export type ${alias} = ${type};`,
            '',
          ],
        ),
      ].join('\n'),
    );
  }

  sections.push(
    [
      '/* ATTRIBUTES SURFACES */',
      '',
      ...sources.map(
        (source: CustomAttributeSource): string => `${renderAttributeInterface(source)}\n`,
      ),
    ].join('\n'),
  );

  const reactInterfaceExtensions: ReadonlyMap<string, readonly string[]> =
    collectReactInterfaceExtensions(sources);

  sections.push(
    [
      REACT_AUGMENTATION_NOTE,
      ...[...reactInterfaceExtensions.entries()].flatMap(
        ([reactInterface, interfaceNames]): readonly string[] => [
          `  interface ${reactInterface}<T> extends ${interfaceNames.join(', ')} {}`,
          '',
        ],
      ),
      REACT_AUGMENTATION_SUFFIX,
    ].join('\n'),
  );

  return sections.join('\n');
}

/* SCRIPT */

/**
 * Formats the generated content with the repository Prettier configuration, so the committed file
 * never fights `yarn format:check`.
 */
async function formatContent(content: string): Promise<string> {
  const config = await resolveConfig(OUTPUT_FILE);

  return format(content, { ...config, filepath: OUTPUT_FILE });
}

/**
 * Generates the content of `src/custom-attributes-jsx.generated.ts` from the scanned sources.
 *
 * Exposed for the unit test keeping the committed file from drifting.
 */
export async function generateCustomAttributesJsx(): Promise<string> {
  return formatContent(renderCustomAttributesJsx(scanCustomAttributeSources()));
}

async function main(): Promise<void> {
  const content: string = await generateCustomAttributesJsx();

  writeFileSync(OUTPUT_FILE, content);

  console.log(`Generated ${OUTPUT_FILE}`);
}

const isDirectlyExecuted: boolean =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectlyExecuted) {
  await main();
}
