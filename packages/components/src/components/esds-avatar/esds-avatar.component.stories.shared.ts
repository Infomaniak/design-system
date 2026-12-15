export const AVATAR_STORY_IMAGE: string = 'https://github.com/infomaniak.png';

export const AVATAR_SHAPES = ['circle', 'square'] as const;

export const AVATAR_SIZES = ['extra-large', 'large', 'medium', 'small'] as const;

export interface AvatarStoryExtraControls {
  shape: (typeof AVATAR_SHAPES)[number];
  'data-esds-avatar-size': (typeof AVATAR_SIZES)[number];
}
