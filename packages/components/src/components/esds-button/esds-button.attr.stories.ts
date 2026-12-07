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
  EsdsButtonAttr &
    HTMLButtonElement &
    ExtraControls & {
      content: string;
      buttonType: (typeof BUTTON_TYPES)[number];
      size: (typeof BUTTON_SIZES)[number];
    }
> = {
  args: {
    disabled: false,
    loading: false,
    content: 'Text content',
    buttonType: 'primary',
    size: 'medium',
  },
  argTypes: {
    disabled: { control: 'boolean', table: { category: 'Interactive Controls' } },
    loading: { control: 'boolean', table: { category: 'Interactive Controls' } },
    content: { table: { category: 'Interactive Controls' } },
    buttonType: {
      control: 'select',
      options: BUTTON_TYPES,
      table: { category: 'Interactive Controls' },
    },
    size: {
      control: 'select',
      options: BUTTON_SIZES,
      table: { category: 'Interactive Controls' },
    },
  },
  render: (args) =>
    html`<button
      ${defineEsdsButtonAttr}
      esds-button
      ?disabled=${args.disabled}
      ?loading=${args.loading}
      data-esds-button-type=${ifDefined(args.buttonType)}
      data-esds-button-size=${ifDefined(args.size)}
      @click="${() => console.log('clicked')}"
    >
      <esds-icon name="esds:plus"></esds-icon>
      ${args.content}
      <kbd esds-kbd="">⌘</kbd>
    </button>`,
};

export const Link: StoryObj<
  EsdsButtonAttr &
    HTMLAnchorElement &
    ExtraControls & {
      content: string;
    }
> = {
  args: {
    disabled: false,
    loading: false,
    content: 'Link content',
    href: 'https://infomaniak.com',
  },
  argTypes: {
    disabled: { control: 'boolean', table: { category: 'Interactive Controls' } },
    loading: { control: 'boolean', table: { category: 'Interactive Controls' } },
    content: { table: { category: 'Interactive Controls' } },
    href: { table: { category: 'Interactive Controls' } },
  },
  render: (args) =>
    html`<a
      ${defineEsdsButtonAttr}
      esds-button
      href="${args.href}"
      target="_blank"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
    >
      <esds-icon name="esds:plus"></esds-icon>
      ${args.content}
    </a>`,
};

export const TextOnly: StoryObj<
  EsdsButtonAttr &
    HTMLButtonElement &
    ExtraControls & {
      content: string;
    }
> = {
  args: {
    disabled: false,
    loading: false,
    content: 'Text content',
  },
  argTypes: {
    disabled: { control: 'boolean', table: { category: 'Interactive Controls' } },
    loading: { control: 'boolean', table: { category: 'Interactive Controls' } },
    content: { table: { category: 'Interactive Controls' } },
  },
  render: (args) =>
    html`<button
      ${defineEsdsButtonAttr}
      esds-button
      ?disabled=${args.disabled}
      ?loading=${args.loading}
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
    disabled: { control: 'boolean', table: { category: 'Interactive Controls' } },
    loading: { control: 'boolean', table: { category: 'Interactive Controls' } },
  },
  render: (args) => html`
    ${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      ${BUTTON_TYPES.map(
        (variant) => html`
          <button
            ${defineEsdsButtonAttr}
            esds-button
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
    disabled: { control: 'boolean', table: { category: 'Interactive Controls' } },
    loading: { control: 'boolean', table: { category: 'Interactive Controls' } },
  },
  render: (args) => html`
    ${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      ${BUTTON_SIZES.map(
        (variant) => html`
          <button
            ${defineEsdsButtonAttr}
            esds-button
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
        aria-label="open button"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </button>
    </div>
  `,
};
