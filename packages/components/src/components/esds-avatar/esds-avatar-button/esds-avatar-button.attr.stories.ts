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
  loading: boolean;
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
    'data-esds-avatar-size': 'extra-large',
    disabled: false,
    loading: false,
    image: AVATAR_STORY_IMAGE,
    icon: '',
    initials: '',
  },
  argTypes: {
    shape: {
      control: 'select',
      options: AVATAR_SHAPES,
      table: { category: 'attributes' },
    },
    'data-esds-avatar-size': {
      control: 'select',
      options: AVATAR_SIZES,
      table: { category: 'attributes' },
    },
    image: { table: { category: 'attributes' } },
    icon: { table: { category: 'attributes' } },
    initials: { table: { category: 'attributes' } },
    // Not applicable here: square comes from the avatar's `shape`,
    // and type/size from `data-esds-avatar-size`.
    square: { table: { disable: true } },
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
} satisfies Meta<
  EsdsAvatarButtonAttr &
    AvatarButtonExtraControls & {
      square: boolean;
      'data-esds-button-type': string;
      'data-esds-button-size': string;
    }
>;

export default meta;

export const Default: StoryObj<
  EsdsAvatarButtonAttr & EsdsAvatarComponent & AvatarButtonExtraControls
> = {
  render: (args) => html`
    <button
      ${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="${args['data-esds-avatar-size']}"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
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
      type="button"
      data-esds-avatar-size="${args['data-esds-avatar-size']}"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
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
      type="button"
      data-esds-avatar-size="${args['data-esds-avatar-size']}"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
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
      type="button"
      data-esds-avatar-size="${args['data-esds-avatar-size']}"
      ?disabled=${args.disabled}
      ?loading=${args.loading}
    >
      <esds-avatar
        shape="${ifDefined(args.shape)}"
        icon="esds:calendar-user"
      ></esds-avatar>
    </button>
  `,
};
