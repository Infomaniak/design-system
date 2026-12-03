import type { ComponentProps } from 'react';
import { describe, expectTypeOf, it } from 'vitest';
import type { EsdsButtonSize, EsdsButtonType } from './custom-attributes-jsx.generated.ts';

describe('custom attributes JSX typings', () => {
  it('types the esds-button attribute and its modifiers on native buttons and anchors', () => {
    type ButtonProps = ComponentProps<'button'>;
    type AnchorProps = ComponentProps<'a'>;

    expectTypeOf<ButtonProps>().toHaveProperty('esds-button');
    expectTypeOf<ButtonProps['square']>().toEqualTypeOf<boolean | undefined>();
    expectTypeOf<ButtonProps['data-esds-button-type']>().toEqualTypeOf<
      EsdsButtonType | undefined
    >();
    expectTypeOf<ButtonProps['data-esds-button-size']>().toEqualTypeOf<
      EsdsButtonSize | undefined
    >();
    expectTypeOf<ButtonProps['loading']>().toEqualTypeOf<boolean | undefined>();

    expectTypeOf<AnchorProps>().toHaveProperty('esds-button');
    expectTypeOf<AnchorProps['disabled']>().toEqualTypeOf<boolean | undefined>();
  });

  it('types the other custom attributes on their host elements', () => {
    expectTypeOf<ComponentProps<'a'>>().toHaveProperty('esds-text-link');
    expectTypeOf<ComponentProps<'a'>>().toHaveProperty('esds-avatar-button');
    expectTypeOf<ComponentProps<'div'>>().toHaveProperty('esds-body');
    expectTypeOf<ComponentProps<'div'>>().toHaveProperty('esds-heading');
    expectTypeOf<ComponentProps<'kbd'>>().toHaveProperty('esds-kbd');
  });

  it('restricts the custom attributes to the elements accepted at runtime', () => {
    expectTypeOf<ComponentProps<'div'>>().not.toHaveProperty('esds-button');
    expectTypeOf<ComponentProps<'div'>>().not.toHaveProperty('esds-avatar-button');
    expectTypeOf<ComponentProps<'div'>>().not.toHaveProperty('esds-text-link');
    expectTypeOf<ComponentProps<'button'>>().not.toHaveProperty('esds-text-link');
  });

  it('rejects invalid attribute values', () => {
    const validButton: ComponentProps<'button'> = {
      'data-esds-button-type': 'primary',
      'data-esds-button-size': 'medium',
    };

    // @ts-expect-error - 'banana' is not a valid button type
    const invalidType: ComponentProps<'button'> = { 'data-esds-button-type': 'banana' };
    // @ts-expect-error - 'huge' is not a valid button size
    const invalidSize: ComponentProps<'button'> = { 'data-esds-button-size': 'huge' };

    void validButton;
    void invalidType;
    void invalidSize;
  });
});
