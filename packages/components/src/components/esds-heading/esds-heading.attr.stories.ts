import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { htmlElementRef } from '../../helpers/.private/component/html-element-ref.ts';
import { AttributeRegistry } from '../../helpers/custom-attribute/custom-attribute.ts';
import documentation from './esds-heading.attr.md?raw';
import { EsdsHeadingAttr } from './esds-heading.attr.ts';

const defineEsdsHeadingAttr = htmlElementRef((element: Element) => {
  EsdsHeadingAttr.define({
    registry: AttributeRegistry.of(element.ownerDocument!),
  });
});

const meta = {
  title: 'Components/Heading',
  component: 'esds-heading',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
} satisfies Meta<EsdsHeadingAttr>;

export default meta;

const HEADER_SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

export const Default: StoryObj<
  EsdsHeadingAttr &
    HTMLElement & {
      content: string;
      size: (typeof HEADER_SIZES)[number];
      emphasized: boolean;
    }
> = {
  args: {
    content: 'This is a heading example',
    size: 'md',
    emphasized: false,
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    size: {
      control: 'select',
      options: HEADER_SIZES,
      table: { category: 'attributes' },
    },
    emphasized: {
      control: 'boolean',
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html`<h1
      ${defineEsdsHeadingAttr}
      esds-heading="${args.size}"
      ?emphasized="${args.emphasized}"
    >
      ${args.content}
    </h1>`,
};

export const WithStrongContent: StoryObj<
  EsdsHeadingAttr &
    HTMLElement & {
      size: (typeof HEADER_SIZES)[number];
    }
> = {
  args: {
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: HEADER_SIZES,
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html`<h1
      ${defineEsdsHeadingAttr}
      esds-heading="${args.size}"
    >
      This is a heading example <strong>with strong content</strong>
    </h1>`,
};

export const AllSizes: StoryObj<
  EsdsHeadingAttr &
    HTMLElement & {
      content: string;
      emphasized: boolean;
    }
> = {
  args: {
    content: 'This is a heading example',
    emphasized: false,
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    emphasized: {
      control: 'boolean',
      table: { category: 'attributes' },
    },
  },
  render: (args) => html`
    <h1
      ${defineEsdsHeadingAttr}
      esds-heading="2xl"
      ?emphasized="${args.emphasized}"
    >
      ${args.content}
    </h1>
    <h2
      ${defineEsdsHeadingAttr}
      esds-heading="xl"
      ?emphasized="${args.emphasized}"
    >
      ${args.content}
    </h2>
    <h3
      ${defineEsdsHeadingAttr}
      esds-heading="lg"
      ?emphasized="${args.emphasized}"
    >
      ${args.content}
    </h3>
    <h4
      ${defineEsdsHeadingAttr}
      esds-heading="md"
      ?emphasized="${args.emphasized}"
    >
      ${args.content}
    </h4>
    <h5
      ${defineEsdsHeadingAttr}
      esds-heading="sm"
      ?emphasized="${args.emphasized}"
    >
      ${args.content}
    </h5>
    <h6
      ${defineEsdsHeadingAttr}
      esds-heading="xs"
      ?emphasized="${args.emphasized}"
    >
      ${args.content}
    </h6>
  `,
};
