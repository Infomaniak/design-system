import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { htmlElementRef } from '../../../helpers/.private/component/html-element-ref.ts';
import { AttributeRegistry } from '../../../helpers/custom-attribute/custom-attribute.ts';
import {
  AVATAR_SHAPES,
  AVATAR_SIZES,
  AVATAR_STORY_IMAGE,
  type AvatarStoryExtraControls,
} from '../esds-avatar.component.stories.shared.ts';
import { EsdsAvatarComponent } from '../esds-avatar.component.ts';
import documentation from './esds-avatar-button.attr.md?raw';
import { EsdsAvatarButtonAttr } from './esds-avatar-button.attr.ts';

EsdsAvatarComponent.define();

const defineEsdsAvatarButtonAttr = htmlElementRef((element: Element) => {
  EsdsAvatarButtonAttr.define({
    registry: AttributeRegistry.of(element.ownerDocument!),
  });
});

interface AvatarButtonExtraControls extends AvatarStoryExtraControls {
  disabled: boolean;
  image: string;
  icon: string;
  initials: string;
}

const meta = {
  title: 'Components/Avatar/Avatar Button',
  component: 'esds-avatar-button',
  tags: ['autodocs', 'vr-test'],
  parameters: {
    docs: {
      description: {
        component: documentation,
      },
    },
  },
  args: {
    shape: 'circle',
    size: 'extra-large',
    disabled: false,
    image: AVATAR_STORY_IMAGE,
    icon: '',
    initials: '',
  },
  argTypes: {
    shape: {
      control: 'select',
      options: AVATAR_SHAPES,
      table: { category: 'Interactive Controls' },
    },
    size: {
      control: 'select',
      options: AVATAR_SIZES,
      table: { category: 'Interactive Controls' },
    },
    disabled: { control: 'boolean', table: { category: 'Interactive Controls' } },
    image: { table: { category: 'Interactive Controls' } },
    icon: { table: { category: 'Interactive Controls' } },
    initials: { table: { category: 'Interactive Controls' } },
  },
} satisfies Meta<EsdsAvatarButtonAttr & AvatarButtonExtraControls>;

export default meta;

export const Default: StoryObj<
  EsdsAvatarButtonAttr & EsdsAvatarComponent & AvatarButtonExtraControls
> = {
  render: (args) => html`
    <button
      ${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      data-esds-avatar-size="${args.size}"
      ?disabled=${args.disabled}
    >
      <esds-avatar
        shape="${ifDefined(args.shape)}"
        image="${ifDefined(args.image)}"
        icon="${ifDefined(args.icon)}"
        initials="${ifDefined(args.initials)}"
      ></esds-avatar>
    </button>
  `,
};

export const WithImage: StoryObj<
  EsdsAvatarButtonAttr & EsdsAvatarComponent & AvatarButtonExtraControls
> = {
  render: (args) => html`
    <button
      ${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      data-esds-avatar-size="${args.size}"
      ?disabled=${args.disabled}
    >
      <esds-avatar
        shape="${ifDefined(args.shape)}"
        image="${AVATAR_STORY_IMAGE}"
      ></esds-avatar>
    </button>
  `,
};

export const WithInitials: StoryObj<
  EsdsAvatarButtonAttr & EsdsAvatarComponent & AvatarButtonExtraControls
> = {
  render: (args) => html`
    <button
      ${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      data-esds-avatar-size="${args.size}"
      ?disabled=${args.disabled}
    >
      <esds-avatar
        shape="${ifDefined(args.shape)}"
        initials="AB"
      ></esds-avatar>
    </button>
  `,
};

export const WithIcon: StoryObj<
  EsdsAvatarButtonAttr & EsdsAvatarComponent & AvatarButtonExtraControls
> = {
  render: (args) => html`
    <button
      ${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      data-esds-avatar-size="${args.size}"
      ?disabled=${args.disabled}
    >
      <esds-avatar
        shape="${ifDefined(args.shape)}"
        icon="esds:calendar-user"
      ></esds-avatar>
    </button>
  `,
};
