import { EsdsSeparatorComponent } from '@infomaniak-design-system/components';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import documentation from './esds-separator.component.md?raw';

EsdsSeparatorComponent.define();

const meta = {
  title: 'Components/Separator',
  component: 'esds-separator',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
  render: (args) => html`
    <div
      style="display: flex; align-items: center; min-height: 3rem; flex-direction: ${
        args.orientation === 'vertical' ? 'row' : 'column'
      }"
    >
      <span>before</span>
      <esds-separator
        .orientation=${args.orientation}
        ?decorative=${args.decorative}
      ></esds-separator>
      <span>after</span>
    </div>
  `,
} satisfies Meta<EsdsSeparatorComponent>;

export default meta;

type Story = StoryObj<EsdsSeparatorComponent>;

export const Default: Story = {};

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
  },
};

export const Decorative: Story = {
  args: {
    decorative: true,
  },
};
