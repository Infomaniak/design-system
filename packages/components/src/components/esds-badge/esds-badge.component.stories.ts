import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import documentation from './esds-badge.component.md?raw';
import { EsdsBadgeComponent } from './esds-badge.component.ts';

EsdsBadgeComponent.define();

const BADGE_TYPES = ['primary', 'neutral'] as const;

interface ExtraControls {
  badgeType: (typeof BADGE_TYPES)[number];
}

const meta = {
  title: 'Components/Badge',
  component: 'esds-badge',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
  args: {
    badgeType: 'primary',
  },
  argTypes: {
    badgeType: {
      control: 'select',
      options: BADGE_TYPES,
      table: { category: 'Interactive Controls' },
    },
  },
} satisfies Meta<EsdsBadgeComponent & ExtraControls>;

export default meta;

export const Default: StoryObj<
  EsdsBadgeComponent &
    ExtraControls & {
      'default-slot': string;
    }
> = {
  args: {
    'default-slot': '3',
  },
  render: (args) =>
    html`<esds-badge data-esds-badge-type=${ifDefined(args.badgeType)}
      >${args['default-slot']}</esds-badge
    >`,
};

export const Empty: StoryObj<EsdsBadgeComponent & ExtraControls> = {
  render: (args) =>
    html`<esds-badge data-esds-badge-type=${ifDefined(args.badgeType)}></esds-badge>`,
};
