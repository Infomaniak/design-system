import type { ComponentProps } from 'react';
import { describe, expectTypeOf, it } from 'vitest';
import type { EsdsButtonSize, EsdsButtonType } from './custom-attributes-jsx.generated.ts';

describe('custom attributes JSX typings', () => {
  it('types the esds-button attribute and its modifiers on native buttons and anchors', () => {
    type ButtonProps = ComponentProps<'button'>;
    type AnchorProps = ComponentProps<'a'>;

    // Presence attributes: React 19 drops boolean-valued unknown attributes, so the surface only
    // accepts the empty string.
    expectTypeOf<ButtonProps['esds-button']>().toEqualTypeOf<'' | undefined>();
    // `loading` and `square` are documented as booleans: they get the same widened form as the
    // native `disabled` (boolean, plus the presence form for hosts where it is not native).
    expectTypeOf<ButtonProps['square']>().toEqualTypeOf<boolean | '' | undefined>();
    expectTypeOf<ButtonProps['loading']>().toEqualTypeOf<boolean | '' | undefined>();
    expectTypeOf<ButtonProps['data-esds-button-type']>().toEqualTypeOf<
      EsdsButtonType | undefined
    >();
    expectTypeOf<ButtonProps['data-esds-button-size']>().toEqualTypeOf<
      EsdsButtonSize | undefined
    >();

    expectTypeOf<AnchorProps['esds-button']>().toEqualTypeOf<'' | undefined>();
    // `disabled` is natively boolean on <button> and widened with the presence form for hosts
    // where it is not (e.g. <a>).
    expectTypeOf<ButtonProps['disabled']>().toEqualTypeOf<boolean | undefined>();
    expectTypeOf<AnchorProps['disabled']>().toEqualTypeOf<boolean | '' | undefined>();
  });

  it('types the other custom attributes on their host elements', () => {
    expectTypeOf<ComponentProps<'a'>>().toHaveProperty('esds-text-link');
    expectTypeOf<ComponentProps<'a'>>().toHaveProperty('esds-avatar-button');
    expectTypeOf<ComponentProps<'div'>>().toHaveProperty('esds-body');
    expectTypeOf<ComponentProps<'div'>>().toHaveProperty('esds-heading');
    expectTypeOf<ComponentProps<'kbd'>>().toHaveProperty('esds-kbd');
  });

  it('types the value-bearing custom attributes with their documented sizes', () => {
    type BodyProps = ComponentProps<'p'>;
    type HeadingProps = ComponentProps<'h3'>;

    // `esds-body` and `esds-heading` select the typography size via their value; the empty string
    // (bare attribute) applies the default `md` styling of each attribute.
    expectTypeOf<BodyProps['esds-body']>().toEqualTypeOf<
      '' | 'xs' | 'sm' | 'md' | 'lg' | undefined
    >();
    expectTypeOf<HeadingProps['esds-heading']>().toEqualTypeOf<
      '' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | undefined
    >();
  });

  it('restricts the custom attributes to the elements accepted at runtime', () => {
    expectTypeOf<ComponentProps<'div'>>().not.toHaveProperty('esds-button');
    expectTypeOf<ComponentProps<'div'>>().not.toHaveProperty('esds-avatar-button');
    expectTypeOf<ComponentProps<'div'>>().not.toHaveProperty('esds-text-link');
    expectTypeOf<ComponentProps<'button'>>().not.toHaveProperty('esds-text-link');
  });

  it('accepts the presence idiom and rejects the React 19 boolean shorthand', () => {
    const validButton: ComponentProps<'button'> = {
      'esds-button': '',
      square: '',
      loading: '',
      disabled: true,
      'data-esds-button-type': 'primary',
      'data-esds-button-size': 'medium',
    };
    const validAnchor: ComponentProps<'a'> = {
      'esds-button': '',
      'esds-text-link': '',
      disabled: '',
      href: '#',
    };

    // @ts-expect-error - React 19 drops boolean-valued unknown attributes: the JSX shorthand would never reach the DOM
    const shorthandFlag: ComponentProps<'button'> = { 'esds-button': true };
    // Boolean-documented modifiers accept the boolean form, like the native `disabled`.
    const booleanSquare: ComponentProps<'button'> = { square: true };
    const booleanLoading: ComponentProps<'button'> = { loading: true };
    // @ts-expect-error - 'banana' is not a valid button type
    const invalidType: ComponentProps<'button'> = { 'data-esds-button-type': 'banana' };
    // @ts-expect-error - 'huge' is not a valid button size
    const invalidSize: ComponentProps<'button'> = { 'data-esds-button-size': 'huge' };

    void validButton;
    void validAnchor;
    void shorthandFlag;
    void booleanSquare;
    void booleanLoading;
    void invalidType;
    void invalidSize;
  });

  it('accepts the documented value-bearing usages and rejects invalid values', () => {
    // The empty string is the bare-attribute form applying the default `md` styling.
    const defaultSizeBody: ComponentProps<'p'> = { 'esds-body': '' };
    const defaultSizeHeading: ComponentProps<'h3'> = { 'esds-heading': '' };
    const validBody: ComponentProps<'p'> = { 'esds-body': 'md' };
    const validHeading: ComponentProps<'h3'> = { 'esds-heading': '2xl' };

    // @ts-expect-error - 'banana' is not a valid body text size
    const invalidBody: ComponentProps<'p'> = { 'esds-body': 'banana' };
    // @ts-expect-error - 'huge' is not a valid heading text size
    const invalidHeading: ComponentProps<'h3'> = { 'esds-heading': 'huge' };

    void defaultSizeBody;
    void defaultSizeHeading;
    void validBody;
    void validHeading;
    void invalidBody;
    void invalidHeading;
  });

  it('keeps the native attribute typings untouched', () => {
    expectTypeOf<ComponentProps<'button'>['type']>().toEqualTypeOf<
      'submit' | 'reset' | 'button' | undefined
    >();

    // The native boolean form of `disabled` on <button> is still accepted.
    const nativeDisabled: ComponentProps<'button'> = { disabled: true };
    void nativeDisabled;
  });
});
