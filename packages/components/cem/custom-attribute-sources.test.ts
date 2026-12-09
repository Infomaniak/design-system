import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  REACT_INTERFACE_BY_HOST_ELEMENT,
  scanCustomAttributeSources,
  type CustomAttributeSource,
} from './custom-attribute-sources.ts';

describe('custom-attribute-sources', () => {
  describe('REACT_INTERFACE_BY_HOST_ELEMENT', () => {
    it('augments the dedicated React interface of each host element', () => {
      expect(REACT_INTERFACE_BY_HOST_ELEMENT).toEqual({
        '*': 'HTMLAttributes',
        a: 'AnchorHTMLAttributes',
        button: 'ButtonHTMLAttributes',
        kbd: 'HTMLAttributes',
      });
    });
  });

  describe('scanCustomAttributeSources', () => {
    let tmpDir: string;

    beforeEach(() => {
      tmpDir = join(
        tmpdir(),
        `custom-attribute-sources-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      );
      mkdirSync(join(tmpDir, 'components'), { recursive: true });
    });

    afterEach(() => {
      rmSync(tmpDir, { force: true, recursive: true });
    });

    function writeAttrSource(name: string, content: string): string {
      const filePath: string = join(tmpDir, 'components', name);

      writeFileSync(filePath, content);

      return filePath;
    }

    it('scans the shipped custom attributes sorted by class name', () => {
      const sources: readonly CustomAttributeSource[] = scanCustomAttributeSources();

      expect(sources.map(({ className }) => className)).toEqual([
        'EsdsAvatarButtonAttr',
        'EsdsBodyAttr',
        'EsdsButtonAttr',
        'EsdsHeadingAttr',
        'EsdsKbdAttr',
        'EsdsTextLinkAttr',
      ]);
    });

    it('parses the docblock of the shipped esds-button attribute', () => {
      const button: CustomAttributeSource | undefined = scanCustomAttributeSources().find(
        ({ className }) => className === 'EsdsButtonAttr',
      );

      expect(button).toEqual({
        className: 'EsdsButtonAttr',
        tagName: 'esds-button',
        summary: 'Button attribute',
        description: [
          'A custom attribute for styling buttons while preserving native anchor behavior.',
          "The element's native semantics are never overridden: no `role` is set (an `<a href>`",
          'keeps its implicit `link` role), and an author-defined accessible name is preserved.',
        ].join('\n'),
        hostElements: ['a', 'button'],
        attributes: [
          { name: 'disabled', type: 'boolean', description: 'Disables the button' },
          {
            name: 'loading',
            type: undefined,
            description: 'Displays a loading state on the button',
          },
          {
            name: 'square',
            type: undefined,
            description: 'Removes the padding and forces a square icon-only button',
          },
          {
            name: 'data-esds-button-type',
            type: "'primary' | 'primary-destructive' | 'secondary' | 'secondary-destructive' | 'ghost-primary' | 'ghost-secondary' | 'ghost-destructive'",
            description: 'Applies a button type (`primary`, `secondary`, `ghost-*`, …)',
          },
          {
            name: 'data-esds-button-size',
            type: "'small' | 'medium' | 'large'",
            description: 'Applies a button size (`small`, `medium`, `large`)',
          },
        ],
      });
    });

    it('parses attributes without documented additional attributes', () => {
      const textLink: CustomAttributeSource | undefined = scanCustomAttributeSources().find(
        ({ className }) => className === 'EsdsTextLinkAttr',
      );

      expect(textLink).toMatchObject({
        tagName: 'esds-text-link',
        hostElements: ['a'],
        attributes: [],
      });
      expect(textLink!.value).toBeUndefined();
    });

    it('parses the value of the shipped value-bearing attributes', () => {
      const sources: readonly CustomAttributeSource[] = scanCustomAttributeSources();

      expect(sources.find(({ className }) => className === 'EsdsBodyAttr')!.value).toEqual({
        type: "'' | 'xs' | 'sm' | 'md' | 'lg'",
        description: 'Selects the body text size (empty string: default size, md)',
      });
      expect(sources.find(({ className }) => className === 'EsdsHeadingAttr')!.value).toEqual({
        type: "'' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'",
        description: 'Selects the heading text size (empty string: default size, md)',
      });
    });

    it('parses a fixture with a multi-class file and a non-attr declaration in between', () => {
      writeAttrSource(
        'esds-foo.attr.ts',
        [
          '/**',
          ' * The define options of the attribute.',
          ' */',
          'export interface EsdsFooAttrDefineOptions {',
          '  readonly registry?: unknown;',
          '}',
          '',
          '/**',
          ' * A first attribute.',
          ' *',
          ' * @host a',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
          '',
          '/**',
          ' * A second attribute.',
          ' *',
          ' * @summary Second attribute',
          ' * @element esds-bar',
          ' * @host kbd',
          ' * @attr {boolean} baz - Enables baz',
          ' * with a continuation line.',
          ' */',
          'export class EsdsBarAttr {',
          "  static define(): void { registry.defineOptionally('esds-bar', EsdsBarAttr); }",
          '}',
        ].join('\n'),
      );

      const sources: readonly CustomAttributeSource[] = scanCustomAttributeSources({
        srcDir: tmpDir,
      });

      expect(
        sources.map(({ className, tagName, hostElements }) => ({
          className,
          tagName,
          hostElements,
        })),
      ).toEqual([
        { className: 'EsdsBarAttr', tagName: 'esds-bar', hostElements: ['kbd'] },
        { className: 'EsdsFooAttr', tagName: 'esds-foo', hostElements: ['a'] },
      ]);
      expect(sources[0]!.summary).toBe('Second attribute');
      expect(sources[0]!.attributes).toEqual([
        { name: 'baz', type: 'boolean', description: 'Enables baz\nwith a continuation line.' },
      ]);
    });

    it('parses a fixture with a @value tag and a continuation line', () => {
      writeAttrSource(
        'esds-foo.attr.ts',
        [
          '/**',
          ' * A value-bearing attribute.',
          ' *',
          ' * @host a',
          " * @value {'xs' | 'sm'} - Selects the foo size",
          ' * (default: xs).',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
      );

      const sources: readonly CustomAttributeSource[] = scanCustomAttributeSources({
        srcDir: tmpDir,
      });

      expect(sources[0]!.value).toEqual({
        type: "'xs' | 'sm'",
        description: 'Selects the foo size\n(default: xs).',
      });
    });

    it.each([
      {
        name: 'a missing @host tag',
        content: [
          '/**',
          ' * An attribute without host elements.',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'Missing @host JSDoc tag on EsdsFooAttr',
      },
      {
        name: 'an empty @host tag',
        content: [
          '/**',
          ' * @host',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'Missing host elements in the @host tag of EsdsFooAttr',
      },
      {
        name: 'an unknown host element',
        content: [
          '/**',
          ' * @host buttton',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'Unknown host element "buttton"',
      },
      {
        name: 'the "*" host element combined with other elements',
        content: [
          '/**',
          ' * @host *, a',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'must be used alone',
      },
      {
        name: 'a missing attribute registration',
        content: ['/**', ' * @host a', ' */', 'export class EsdsFooAttr {', '}'].join('\n'),
        expectedError: 'Expected exactly one attribute registration in EsdsFooAttr',
      },
      {
        name: 'an @element tag not matching the registered attribute name',
        content: [
          '/**',
          ' * @element esds-not-foo',
          ' * @host a',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'declares "esds-not-foo" but the class registers "esds-foo"',
      },
      {
        name: 'a class name without the "Attr" suffix',
        content: [
          '/**',
          ' * @host a',
          ' */',
          'export class EsdsFoo {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFoo); }",
          '}',
        ].join('\n'),
        expectedError: 'must be named with an "Attr" suffix, got "EsdsFoo"',
      },
      {
        name: 'an invalid attribute name',
        content: [
          '/**',
          ' * @host a',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('Foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'Invalid attribute name "Foo"',
      },
      {
        name: 'a malformed @attr tag',
        content: [
          '/**',
          ' * @host a',
          ' * @attr {boolean}',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'Malformed @attr tag of EsdsFooAttr',
      },
      {
        name: 'a malformed @value tag',
        content: [
          '/**',
          ' * @host a',
          " * @value 'xs' | 'sm'",
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'Malformed @value tag of EsdsFooAttr',
      },
      {
        name: 'an @attr tag documenting the attribute enabled by the class itself',
        content: [
          '/**',
          ' * @host a',
          ' * @attr {boolean} esds-foo - Duplicate',
          ' */',
          'export class EsdsFooAttr {',
          "  static define(): void { registry.defineOptionally('esds-foo', EsdsFooAttr); }",
          '}',
        ].join('\n'),
        expectedError: 'must not document the attribute enabled by the class itself (esds-foo)',
      },
    ])('rejects $name', ({ content, expectedError }) => {
      writeAttrSource('esds-foo.attr.ts', content);

      expect(() => scanCustomAttributeSources({ srcDir: tmpDir })).toThrow(expectedError);
    });
  });
});
