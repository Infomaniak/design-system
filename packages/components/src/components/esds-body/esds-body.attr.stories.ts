import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { htmlElementRef } from '../../helpers/.private/component/html-element-ref.ts';
import { AttributeRegistry } from '../../helpers/custom-attribute/custom-attribute.ts';
import documentation from './esds-body.attr.md?raw';
import { EsdsBodyAttr } from './esds-body.attr.ts';

const defineEsdsBodyAttr = htmlElementRef((element: Element) => {
  EsdsBodyAttr.define({
    registry: AttributeRegistry.of(element.ownerDocument!),
  });
});

const meta = {
  title: 'Components/Body',
  component: 'esds-body',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
} satisfies Meta<EsdsBodyAttr>;

export default meta;

const BODY_SIZES = ['xs', 'sm', 'md', 'lg'] as const;

export const Default: StoryObj<
  EsdsBodyAttr &
    HTMLElement & {
      text: string;
      size: (typeof BODY_SIZES)[number];
      emphasized: boolean;
    }
> = {
  args: {
    text: 'This is a body example',
    size: 'md',
    emphasized: false,
  },
  argTypes: {
    text: { table: { category: 'Interactive Controls' } },
    size: {
      control: 'select',
      options: BODY_SIZES,
      table: { category: 'Interactive Controls' },
    },
    emphasized: {
      control: 'boolean',
      table: { category: 'Interactive Controls' },
    },
  },
  render: (args) =>
    html`<p
      ${defineEsdsBodyAttr}
      esds-body="${args.size}"
      ?emphasized="${args.emphasized}"
    >
      ${args.text}
    </p>`,
};

export const WithStrongContent: StoryObj<
  EsdsBodyAttr &
    HTMLElement & {
      size: (typeof BODY_SIZES)[number];
    }
> = {
  args: {
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: BODY_SIZES,
      table: { category: 'Interactive Controls' },
    },
  },
  render: (args) =>
    html`<p
      ${defineEsdsBodyAttr}
      esds-body="${args.size}"
    >
      This is a body example <strong>with strong content</strong>
    </p>`,
};

export const AllSizes: StoryObj<
  EsdsBodyAttr &
    HTMLElement & {
      text: string;
      emphasized: boolean;
    }
> = {
  args: {
    text: 'This is a body example',
    emphasized: false,
  },
  argTypes: {
    text: { table: { category: 'Interactive Controls' } },
    emphasized: {
      control: 'boolean',
      table: { category: 'Interactive Controls' },
    },
  },
  render: (args) => html`
    ${BODY_SIZES.map((size) => {
      return html`<p
        ${defineEsdsBodyAttr}
        esds-body="${size}"
        ?emphasized="${args.emphasized}"
      >
        ${args.text}
      </p>`;
    })}
  `,
};
