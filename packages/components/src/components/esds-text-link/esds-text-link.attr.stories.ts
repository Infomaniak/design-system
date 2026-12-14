import { EsdsIconComponent } from '@infomaniak-design-system/components';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { htmlElementRef } from '../../helpers/.private/component/html-element-ref.ts';
import { AttributeRegistry } from '../../helpers/custom-attribute/custom-attribute.ts';
import documentation from './esds-text-link.attr.md?raw';
import { EsdsTextLinkAttr } from './esds-text-link.attr.ts';

EsdsIconComponent.define();

const defineEsdsLinkAttr = htmlElementRef((element: Element) => {
  EsdsTextLinkAttr.define({
    registry: AttributeRegistry.of(element.ownerDocument!),
  });
});

const meta = {
  title: 'Components/Text Link',
  component: 'esds-text-link',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
} satisfies Meta<EsdsTextLinkAttr>;

export default meta;

type Story = StoryObj<EsdsTextLinkAttr & HTMLAnchorElement & { content: string }>;

export const Default: Story = {
  args: {
    content: 'Text link',
    href: 'https://infomaniak.com',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
  },
  render: (args) =>
    html`<a
      ${defineEsdsLinkAttr}
      esds-text-link
      href="${args.href}"
      >${args.content}</a
    >`,
};

export const External: Story = {
  args: {
    content: 'Opens in new tab',
    href: 'https://infomaniak.com',
    target: '_blank',
    rel: 'noopener noreferrer nofollow',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
    target: { table: { category: 'attributes' } },
    rel: { table: { category: 'attributes' } },
  },
  render: (args) => html`
    <a
      ${defineEsdsLinkAttr}
      esds-text-link
      href="${args.href}"
      target="${args.target}"
      rel="${args.rel}"
      >${args.content}</a
    >
  `,
};

export const Download: Story = {
  args: {
    content: 'Download file',
    href: '/some-file.pdf',
    download: 'my-file.pdf',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
    download: { table: { category: 'attributes' } },
  },
  render: (args) => html`
    <a
      ${defineEsdsLinkAttr}
      esds-text-link
      href="${args.href}"
      download="${args.download}"
    >
      ${args.content}
    </a>
  `,
};

export const WithIcon: Story = {
  args: {
    content: 'Infomaniak',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
  },
  render: (args) => html`
    <a
      ${defineEsdsLinkAttr}
      esds-text-link
      href="https://infomaniak.com"
      target="_blank"
    >
      ${args.content}
      <esds-icon
        name="esds:square-arrow-out-up-right"
        inline
      ></esds-icon>
    </a>
  `,
};

export const Underline: Story = {
  args: {
    content: 'Link with underline',
    href: 'https://infomaniak.com',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
  },
  parameters: {
    docs: {
      description: {
        story: 'Add the **underline** attribute to add an _underline_ effect on the link.',
      },
    },
  },
  render: (args) => html`
    <a
      ${defineEsdsLinkAttr}
      esds-text-link
      underline
      href="${args.href}"
    >
      ${args.content}
    </a>
  `,
};
