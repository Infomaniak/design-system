import { EsdsIconComponent, EsdsKbdAttr } from '@infomaniak-design-system/components';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { htmlElementRef } from '../../helpers/.private/component/html-element-ref.ts';
import { AttributeRegistry } from '../../helpers/custom-attribute/custom-attribute.ts';
import documentation from './esds-button.attr.md?raw';
import { EsdsButtonAttr } from './esds-button.attr.ts';

EsdsIconComponent.define();

const defineEsdsButtonAttr = htmlElementRef((element: Element) => {
  EsdsButtonAttr.define({
    registry: AttributeRegistry.of(element.ownerDocument!),
  });
  EsdsKbdAttr.define({
    registry: AttributeRegistry.of(element.ownerDocument!),
  });
});

const meta = {
  title: 'Components/Button',
  component: 'esds-button',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
} satisfies Meta<EsdsButtonAttr>;

export default meta;

interface ExtraControls {
  disabled: boolean;
  loading: boolean;
  square: boolean;
  'data-esds-button-type': (typeof BUTTON_TYPES)[number];
  'data-esds-button-size': (typeof BUTTON_SIZES)[number];
}

const BUTTON_TYPES = [
  'primary',
  'primary-destructive',
  'secondary',
  'secondary-destructive',
  'ghost-primary',
  'ghost-secondary',
  'ghost-destructive',
] as const;

const BUTTON_SIZES = ['small', 'medium', 'large'] as const;

const BUTTON_GRID_STYLES = html`<style>
  .buttons-container {
    display: grid;
    grid-template-columns: repeat(2, auto);
    align-items: center;
    justify-content: start;
    justify-items: start;
    gap: 16px 12px;
  }
</style>`;

export const Button: StoryObj<
  EsdsButtonAttr & HTMLButtonElement & ExtraControls & { content: string }
> = {
  args: {
    disabled: false,
    loading: false,
    square: false,
    content: 'Text content',
    'data-esds-button-type': 'primary',
    'data-esds-button-size': 'medium',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
  },
  render: (args) =>
    html`<button
      ${defineEsdsButtonAttr}
      esds-button
      type="button"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
      ?square=${args.square}
      data-esds-button-type=${ifDefined(args['data-esds-button-type'])}
      data-esds-button-size=${ifDefined(args['data-esds-button-size'])}
      @click="${() => console.log('clicked')}"
    >
      <esds-icon name="esds:plus"></esds-icon>
      ${args.content}
      <kbd esds-kbd="">⌘</kbd>
    </button>`,
};

export const Link: StoryObj<
  EsdsButtonAttr & HTMLAnchorElement & ExtraControls & { content: string }
> = {
  args: {
    disabled: false,
    loading: false,
    square: false,
    content: 'Link content',
    href: 'https://infomaniak.com',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
    // The type/size are demonstrated in the Button story; they would be dead controls here.
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) =>
    html`<a
      ${defineEsdsButtonAttr}
      esds-button
      href="${args.href}"
      target="_blank"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
      ?square=${args.square}
    >
      <esds-icon name="esds:plus"></esds-icon>
      ${args.content}
    </a>`,
};

export const TextOnly: StoryObj<
  EsdsButtonAttr & HTMLButtonElement & ExtraControls & { content: string }
> = {
  args: {
    disabled: false,
    loading: false,
    square: false,
    content: 'Text content',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    // The type/size are demonstrated in the Button story; they would be dead controls here.
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) =>
    html`<button
      ${defineEsdsButtonAttr}
      esds-button
      type="button"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
      ?square=${args.square}
    >
      ${args.content}
    </button>`,
};

export const Types: StoryObj<EsdsButtonAttr & HTMLButtonElement & ExtraControls> = {
  args: {
    disabled: false,
    loading: false,
  },
  argTypes: {
    // Static grids: each row sets its own variant/size, so the CEM controls would be dead.
    square: { table: { disable: true } },
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) => html`
    ${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      ${BUTTON_TYPES.map(
        (variant) => html`
          <button
            ${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-type=${ifDefined(variant)}
            ?disabled=${args.disabled}
            ?loading=${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
            ${variant}
          </button>
          <button
            ${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-type=${ifDefined(variant)}
            square
            aria-label=${variant}
            ?disabled=${args.disabled}
            ?loading=${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
          </button>
        `,
      )}
    </div>
  `,
};

export const Sizes: StoryObj<EsdsButtonAttr & HTMLButtonElement & ExtraControls> = {
  args: {
    disabled: false,
    loading: false,
  },
  argTypes: {
    // Static grids: each row sets its own variant/size, so the CEM controls would be dead.
    square: { table: { disable: true } },
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) => html`
    ${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      ${BUTTON_SIZES.map(
        (variant) => html`
          <button
            ${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-size=${ifDefined(variant)}
            ?disabled=${args.disabled}
            ?loading=${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
            ${variant}
          </button>
          <button
            ${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-size=${ifDefined(variant)}
            square
            aria-label=${variant}
            ?disabled=${args.disabled}
            ?loading=${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
          </button>
        `,
      )}
    </div>
  `,
};

export const AuthorAriaLabel: StoryObj = {
  parameters: {
    docs: {
      description: {
        story:
          'Both elements carry an author-defined `aria-label` and identical content: the custom attribute preserves it on both element types, so that screen readers announce a unique accessible name per control.',
      },
    },
  },
  render: () => html`
    ${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      <a
        ${defineEsdsButtonAttr}
        esds-button
        href="#"
        aria-label="open link"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </a>
      <button
        ${defineEsdsButtonAttr}
        esds-button
        type="button"
        aria-label="open button"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </button>
    </div>
  `,
};
