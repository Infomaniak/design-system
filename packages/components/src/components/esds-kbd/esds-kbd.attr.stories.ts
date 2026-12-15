import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { htmlElementRef } from '../../helpers/.private/component/html-element-ref.ts';
import { AttributeRegistry } from '../../helpers/custom-attribute/custom-attribute.ts';
import documentation from './esds-kbd.attr.md?raw';
import { EsdsKbdAttr } from './esds-kbd.attr.ts';

const defineEsdsKbdAttr = htmlElementRef((element: Element) => {
  EsdsKbdAttr.define({
    registry: AttributeRegistry.of(element.ownerDocument!),
  });
});

const KBD_SIZES = ['medium', 'large'] as const;

const meta = {
  title: 'Components/Kbd',
  component: 'esds-kbd',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
} satisfies Meta<EsdsKbdAttr>;

export default meta;

type Story = StoryObj<
  EsdsKbdAttr &
    HTMLElement & {
      text: string;
      'data-esds-kbd-size': (typeof KBD_SIZES)[number];
    }
>;

export const Default: Story = {
  args: {
    text: '/',
    'data-esds-kbd-size': 'medium',
  },
  argTypes: {
    text: { table: { category: 'Demo inputs' } },
    'data-esds-kbd-size': {
      control: 'select',
      options: KBD_SIZES,
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html`<p>
      Press
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        data-esds-kbd-size=${args['data-esds-kbd-size']}
        >${args.text}</kbd
      >
      to open the search.
    </p>`,
};

export const Shortcut: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Multi-key shortcuts stay within a single `<kbd esds-kbd>` element. Wrap the `+` separator in a `<span>` so each key is its own flex item and the gap token applies between them, e.g. `<kbd esds-kbd>⌘<span>+</span>K</kbd>`.',
      },
    },
  },
  render: () => html`
    <p>
      Press
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⌘<span>+</span>K</kbd
      >
      to open the command menu.
    </p>
  `,
};

export const SpecialKeys: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Modifier and special keys are plain Unicode characters. Copy the glyph you need from the canvas, or the ready-to-use markup from the source below.',
      },
    },
  },
  render: () => html`
    <div style="display: flex; flex-wrap: wrap; gap: var(--esds-spacing-sm);">
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⇧</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⌥</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⌘</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⌃</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⏎</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⌫</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⇥</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⎋</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⇪</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >⏏</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >←</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >↑</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >→</kbd
      >
      <kbd
        ${defineEsdsKbdAttr}
        esds-kbd
        >↓</kbd
      >
    </div>
  `,
};
