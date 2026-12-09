import { describe, expect, it } from 'vitest';
import {
  scanCustomAttributeSources,
  type CustomAttributeSource,
} from '../cem/custom-attribute-sources.ts';
import {
  generateCustomAttributesJsx,
  renderCustomAttributesJsx,
} from './generate-custom-attributes-jsx.ts';

function createSource(overrides: Partial<CustomAttributeSource> = {}): CustomAttributeSource {
  const source: CustomAttributeSource = {
    className: 'EsdsFooAttr',
    tagName: 'esds-foo',
    summary: 'Foo attribute',
    description: 'A custom attribute for styling foo.',
    hostElements: ['button'],
    attributes: [],
    value: undefined,
  };

  return { ...source, ...overrides };
}

describe('generate-custom-attributes-jsx', () => {
  describe('renderCustomAttributesJsx', () => {
    it('throws when no source is found', () => {
      expect(() => renderCustomAttributesJsx([])).toThrow('No custom attribute sources found');
    });

    it('renders the tag attribute and the documented attributes of each source', () => {
      const content: string = renderCustomAttributesJsx([
        createSource({
          tagName: 'esds-foo',
          attributes: [
            { name: 'bar', type: 'boolean', description: 'Enables bar' },
            { name: 'baz', type: undefined, description: 'Bazzes the foo' },
            {
              name: 'data-esds-foo-flavor',
              type: "'sweet' | 'salty'",
              description: 'Flavors the foo',
            },
          ],
        }),
      ]);

      expect(content).toContain('export interface EsdsFooAttributes {');
      expect(content).toContain(
        '  /** Applies the `esds-foo` custom attribute. Presence attribute: pass an empty string in JSX (`esds-foo=""`). */',
      );
      expect(content).toContain("  'esds-foo'?: '' | undefined;");
      expect(content).toContain('  /** Enables bar */');
      expect(content).toContain("  'bar'?: boolean | '' | undefined;");
      expect(content).toContain(
        '  /** Bazzes the foo Presence attribute: pass an empty string in JSX (`baz=""`). */',
      );
      expect(content).toContain("  'baz'?: '' | undefined;");
      expect(content).toContain('  /** Flavors the foo */');
      expect(content).toContain("  'data-esds-foo-flavor'?: 'sweet' | 'salty' | undefined;");
    });

    it('types a value-bearing tag attribute with its documented union of values', () => {
      const content: string = renderCustomAttributesJsx([
        createSource({
          tagName: 'esds-foo',
          value: {
            type: "'' | 'xs' | 'sm' | 'md'",
            description: 'Selects the foo size (empty string: default size, md)',
          },
        }),
      ]);

      expect(content).toContain(
        '  /** Applies the `esds-foo` custom attribute. Selects the foo size (empty string: default size, md) */',
      );
      expect(content).toContain("  'esds-foo'?: '' | 'xs' | 'sm' | 'md' | undefined;");
      expect(content).not.toContain('esds-foo=""');
    });

    it('describes the host elements of each source', () => {
      expect(renderCustomAttributesJsx([createSource({ hostElements: ['button'] })])).toContain(
        'accepted by `<button>` element.',
      );
      expect(
        renderCustomAttributesJsx([createSource({ hostElements: ['a', 'button'] })]),
      ).toContain('accepted by `<a>` and `<button>` elements.');
      expect(renderCustomAttributesJsx([createSource({ hostElements: ['*'] })])).toContain(
        'accepted by any element.',
      );
    });

    it('renders one exported union per derived data-esds-* attribute, sorted by alias name', () => {
      const content: string = renderCustomAttributesJsx([
        createSource({
          attributes: [
            {
              name: 'data-esds-foo-flavor',
              type: "'sweet' | 'salty'",
              description: 'Flavors the foo',
            },
            { name: 'data-esds-foo-shape', type: "'round'", description: 'Shapes the foo' },
          ],
        }),
      ]);

      const flavorPosition: number = content.indexOf('export type EsdsFooFlavor =');
      const shapePosition: number = content.indexOf('export type EsdsFooShape =');

      expect(flavorPosition).toBeGreaterThanOrEqual(0);
      expect(shapePosition).toBeGreaterThan(flavorPosition);
      expect(content).toContain("export type EsdsFooFlavor = 'sweet' | 'salty';");
      expect(content).toContain("export type EsdsFooShape = 'round';");
    });

    it('augments the React interface of each host element', () => {
      const content: string = renderCustomAttributesJsx([
        createSource({
          className: 'EsdsBarAttr',
          tagName: 'esds-bar',
          hostElements: ['a', 'button'],
        }),
        createSource({ className: 'EsdsBazAttr', tagName: 'esds-baz', hostElements: ['*'] }),
        createSource({ className: 'EsdsQuxAttr', tagName: 'esds-qux', hostElements: ['kbd'] }),
      ]);

      expect(content).toContain('  interface AnchorHTMLAttributes<T> extends EsdsBarAttributes {}');
      expect(content).toContain('  interface ButtonHTMLAttributes<T> extends EsdsBarAttributes {}');
      expect(content).toContain(
        '  interface HTMLAttributes<T> extends EsdsBazAttributes, EsdsQuxAttributes {}',
      );
    });

    it('escapes the end of JSDoc comments in attribute descriptions', () => {
      const content: string = renderCustomAttributesJsx([
        createSource({
          attributes: [
            { name: 'glob', type: 'boolean', description: 'Matches src/**/*.svg paths' },
          ],
        }),
      ]);

      expect(content).toContain('/** Matches src/**\\/*.svg paths */');
    });

    it('rejects two attributes deriving the same type alias', () => {
      expect(() =>
        renderCustomAttributesJsx([
          createSource({
            className: 'EsdsBarAttr',
            tagName: 'esds-bar',
            attributes: [
              { name: 'data-esds-foo-flavor', type: "'sweet'", description: 'Flavors the bar' },
            ],
          }),
          createSource({
            className: 'EsdsBazAttr',
            tagName: 'esds-baz',
            attributes: [
              { name: 'data-esds-foo-flavor', type: "'salty'", description: 'Flavors the baz' },
            ],
          }),
        ]),
      ).toThrow('both derive the "EsdsFooFlavor" type alias');
    });

    it('rejects a type alias colliding with an interface name', () => {
      expect(() =>
        renderCustomAttributesJsx([
          createSource({
            className: 'EsdsButtonAttr',
            tagName: 'esds-button',
            attributes: [
              {
                name: 'data-esds-button-attributes',
                type: 'string',
                description: 'Collides with EsdsButtonAttributes',
              },
            ],
          }),
        ]),
      ).toThrow('colliding with an interface name');
    });
  });

  describe('generateCustomAttributesJsx', () => {
    it('generates the typings of every scanned custom attribute', async () => {
      const generatedContent: string = await generateCustomAttributesJsx();

      for (const { tagName, value } of scanCustomAttributeSources()) {
        expect(generatedContent).toContain(
          value === undefined
            ? `'${tagName}'?: '' | undefined;`
            : `'${tagName}'?: ${value.type} | undefined;`,
        );
      }
    });
  });
});
