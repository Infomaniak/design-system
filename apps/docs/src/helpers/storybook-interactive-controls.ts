import type { ArgTypes } from '@storybook/web-components-vite';

export interface StoryPropertyConfig {
  readonly value: string | number | boolean;
  readonly type?:
    | 'object'
    | 'boolean'
    | 'check'
    | 'inline-check'
    | 'radio'
    | 'inline-radio'
    | 'select'
    | 'multi-select'
    | 'number'
    | 'range'
    | 'file'
    | 'color'
    | 'date'
    | 'text'; /* ControlType*/
  readonly options?: readonly unknown[];
}

export type StoryPropertyConfigLike = StoryPropertyConfig | string;

function storyPropertyConfigLikeToStoryPropertyConfig(
  input: StoryPropertyConfigLike,
): StoryPropertyConfig {
  return typeof input === 'string' ? { value: input } : input;
}

/**
 * Generates Storybook interactive controls configuration for a given set of properties.
 *
 * @param properties - An object where keys represent property names and values represent their configuration.
 * @return Returns an object containing `args` and `argTypes` for Storybook interactive controls.
 */
export function storybookInteractiveControls(properties: Record<string, StoryPropertyConfigLike>): {
  args: Record<string, unknown>;
  argTypes: ArgTypes;
} {
  return {
    args: Object.fromEntries(
      Object.entries(properties).map(
        ([key, property]: [string, StoryPropertyConfig | string]): [string, unknown] => {
          const { value } = storyPropertyConfigLikeToStoryPropertyConfig(property);
          return [key, value];
        },
      ),
    ),
    argTypes: Object.fromEntries(
      Object.entries(properties).map(
        ([key, property]: [string, StoryPropertyConfigLike]): [string, ArgTypes[string]] => {
          const { type, options } = storyPropertyConfigLikeToStoryPropertyConfig(property);
          return [
            key,
            {
              table: {
                category: 'Interactive Controls',
              },
              control: {
                type,
              },
              options,
            },
          ];
        },
      ),
    ),
  };
}
