import { describe, expect, it } from 'vitest';
import { sanitizeLitSnippet } from './snippet-transform.ts';

describe('sanitizeLitSnippet', () => {
  it('passes through snippets that are not Lit templates', () => {
    const source = '<esds-icon name="esds:headset"></esds-icon>';

    expect(sanitizeLitSnippet(source)).toBe(source);
  });

  it('unwraps the html template of a custom-render story', () => {
    expect(sanitizeLitSnippet('html`<esds-icon inline></esds-icon>`')).toBe(
      '<esds-icon inline></esds-icon>',
    );
  });

  it('sanitizes a full default avatar story', () => {
    expect(
      sanitizeLitSnippet(
        [
          'html`<esds-avatar',
          "  data-esds-avatar-size=${ifDefined(args['data-esds-avatar-size'])}",
          '  shape="${ifDefined(args.shape)}"',
          '  image="${ifDefined(args.image)}"',
          '  icon="${ifDefined(undefined)}"',
          '  initials="${ifDefined(undefined)}"',
          '></esds-avatar>`',
        ].join('\n'),
      ),
    ).toBe(
      [
        '<esds-avatar',
        '  data-esds-avatar-size="${args[\'data-esds-avatar-size\']}"',
        '  shape="${args.shape}"',
        '  image="${args.image}"',
        '></esds-avatar>',
      ].join('\n'),
    );
  });

  it('removes private custom-attribute directives and inline event handlers', () => {
    expect(
      sanitizeLitSnippet(
        [
          'html`<button',
          '  ${defineEsdsButtonAttr}',
          '  esds-button',
          '  @click="${() => console.log(\'clicked\')}"',
          '>Text</button>`',
        ].join('\n'),
      ),
    ).toBe('<button\n  esds-button\n>Text</button>');
  });

  it('removes bindings to undefined', () => {
    expect(
      sanitizeLitSnippet(
        [
          'html`<esds-separator',
          '  .orientation=${undefined}',
          '  ?decorative=${undefined}',
          '  data-foo="${ifDefined(undefined)}"',
          '  data-bar=${ifDefined(undefined)}',
          '></esds-separator>`',
        ].join('\n'),
      ),
    ).toBe('<esds-separator\n></esds-separator>');
  });

  it('collapses boolean bindings to their rendered form', () => {
    expect(
      sanitizeLitSnippet(
        [
          'html`<esds-separator',
          '  ?decorative=${false}',
          '  ?emphasized="${false}"',
          '  ?hidden=${true}',
          '  ?disabled="${true}"',
          '></esds-separator>`',
        ].join('\n'),
      ),
    ).toBe('<esds-separator\n  hidden\n  disabled\n></esds-separator>');
  });

  it('resolves ifDefined over a string literal', () => {
    expect(
      sanitizeLitSnippet(
        "html`<esds-avatar\n  shape=\"${ifDefined('circle')}\"\n  size=${ifDefined('')}\n></esds-avatar>`",
      ),
    ).toBe('<esds-avatar\n  shape="circle"\n  size=""\n></esds-avatar>');
  });

  it('keeps identifiers of cross-module constants as placeholders', () => {
    expect(
      sanitizeLitSnippet(
        'html`<esds-avatar\n  image="${ifDefined(STORY_IMAGE)}"\n></esds-avatar>`',
      ),
    ).toBe('<esds-avatar\n  image="${STORY_IMAGE}"\n></esds-avatar>');
  });

  it('converts property bindings of string literals to attributes', () => {
    expect(
      sanitizeLitSnippet("html`<esds-separator\n  .orientation=${'vertical'}\n></esds-separator>`"),
    ).toBe('<esds-separator\n  orientation="vertical"\n></esds-separator>');
  });

  it('normalizes unquoted string bindings to quoted attribute values', () => {
    expect(sanitizeLitSnippet("html`<kbd\n  data-esds-kbd-size=${'medium'}\n>/</kbd>`")).toBe(
      '<kbd\n  data-esds-kbd-size="medium"\n>/</kbd>',
    );
  });

  it('resolves trivial arg-driven ternaries', () => {
    expect(
      sanitizeLitSnippet(
        [
          'html`<div',
          '  style="flex-direction: ${',
          "    'vertical' === 'vertical' ? 'row' : 'column'",
          '  }"',
          '></div>`',
        ].join('\n'),
      ),
    ).toBe('<div\n  style="flex-direction: row"\n></div>');
  });

  it('resolves ternaries comparing an undefined arg to the else branch', () => {
    expect(
      sanitizeLitSnippet(
        "html`<div style=\"flex-direction: ${undefined === 'vertical' ? 'row' : 'column'}\"></div>`",
      ),
    ).toBe('<div style="flex-direction: column"></div>');
  });

  it('inlines string-literal expressions as plain content', () => {
    expect(sanitizeLitSnippet("html`<button>${'Text content'}</button>`")).toBe(
      '<button>Text content</button>',
    );
  });

  it('leaves unrecognized expressions such as render loops untouched', () => {
    const source = [
      'html`',
      '  ${SIZES.map((size) => html`<p esds-body="${size}">${\'x\'}</p>`)}',
      '`',
    ].join('\n');

    expect(sanitizeLitSnippet(source)).toBe(
      '${SIZES.map((size) => html`<p esds-body="${size}">x</p>`)}',
    );
  });

  it('collapses blank lines left behind by removed attributes', () => {
    expect(
      sanitizeLitSnippet('html`<esds-avatar\n\n  shape="circle"\n\n\n  icon=""\n></esds-avatar>`'),
    ).toBe('<esds-avatar\n\n  shape="circle"\n\n  icon=""\n></esds-avatar>');
  });
});
