/**
 * JSX typings of the custom attributes shipped by the design system.
 *
 * AUTO-GENERATED from the `*.attr.ts` sources — do not edit by hand. Regenerate with
 * `yarn generate:custom-attributes-jsx` (runs as part of `yarn build`).
 *
 * Custom attributes (classes extending `CustomAttribute`) are HTML attributes applied to native
 * elements (e.g. `<button esds-button>`), not custom element tags. As the custom elements manifest
 * has no notion of custom attributes, they are excluded from the generated element typings, and
 * their JSX typings are generated here from the `@host` and `@attr` JSDoc tags of their classes,
 * mirroring the runtime validation performed by each custom attribute.
 *
 * NOTE: React 19 drops boolean-valued unknown attributes (unless `data-`/`aria-` prefixed), so
 * presence attributes are typed as `'' | undefined`: pass them as empty strings in JSX (e.g.
 * `esds-button=""`). Attributes natively typed as booleans by React (e.g. `disabled` on
 * `<button>`) keep their boolean typing, widened with the empty-string form for the hosts where
 * it is not natively boolean (e.g. `disabled=""` on anchors).
 *
 * NOTE: only React is covered for now. The file is part of the public API, so the module
 * augmentations are applied to any consumer importing `@infomaniak-design-system/components`.
 */
import type {} from 'react';

/* ATTRIBUTE TYPES */

/**
 * Applicable values of the `data-esds-button-size` attribute.
 */
export type EsdsButtonSize = 'small' | 'medium' | 'large';

/**
 * Applicable values of the `data-esds-button-type` attribute.
 */
export type EsdsButtonType =
  | 'primary'
  | 'primary-destructive'
  | 'secondary'
  | 'secondary-destructive'
  | 'ghost-primary'
  | 'ghost-secondary'
  | 'ghost-destructive';

/* ATTRIBUTES SURFACES */

/**
 * Attributes contributed by the `esds-avatar-button` custom attribute, accepted by `<a>` and `<button>` elements.
 */
export interface EsdsAvatarButtonAttributes {
  /** Applies the `esds-avatar-button` custom attribute. Presence attribute: pass an empty string in JSX (`esds-avatar-button=""`). */
  'esds-avatar-button'?: '' | undefined;
  /** Disables the button */
  disabled?: boolean | '' | undefined;
  /** Displays a loading state on the button Presence attribute: pass an empty string in JSX (`loading=""`). */
  loading?: '' | undefined;
}

/**
 * Attributes contributed by the `esds-body` custom attribute, accepted by any element.
 */
export interface EsdsBodyAttributes {
  /** Applies the `esds-body` custom attribute. Presence attribute: pass an empty string in JSX (`esds-body=""`). */
  'esds-body'?: '' | undefined;
}

/**
 * Attributes contributed by the `esds-button` custom attribute, accepted by `<a>` and `<button>` elements.
 */
export interface EsdsButtonAttributes {
  /** Applies the `esds-button` custom attribute. Presence attribute: pass an empty string in JSX (`esds-button=""`). */
  'esds-button'?: '' | undefined;
  /** Disables the button */
  disabled?: boolean | '' | undefined;
  /** Displays a loading state on the button Presence attribute: pass an empty string in JSX (`loading=""`). */
  loading?: '' | undefined;
  /** Removes the padding and forces a square icon-only button Presence attribute: pass an empty string in JSX (`square=""`). */
  square?: '' | undefined;
  /** Applies a button type (`primary`, `secondary`, `ghost-*`, …) */
  'data-esds-button-type'?:
    | 'primary'
    | 'primary-destructive'
    | 'secondary'
    | 'secondary-destructive'
    | 'ghost-primary'
    | 'ghost-secondary'
    | 'ghost-destructive'
    | undefined;
  /** Applies a button size (`small`, `medium`, `large`) */
  'data-esds-button-size'?: 'small' | 'medium' | 'large' | undefined;
}

/**
 * Attributes contributed by the `esds-heading` custom attribute, accepted by any element.
 */
export interface EsdsHeadingAttributes {
  /** Applies the `esds-heading` custom attribute. Presence attribute: pass an empty string in JSX (`esds-heading=""`). */
  'esds-heading'?: '' | undefined;
}

/**
 * Attributes contributed by the `esds-kbd` custom attribute, accepted by `<kbd>` element.
 */
export interface EsdsKbdAttributes {
  /** Applies the `esds-kbd` custom attribute. Presence attribute: pass an empty string in JSX (`esds-kbd=""`). */
  'esds-kbd'?: '' | undefined;
}

/**
 * Attributes contributed by the `esds-text-link` custom attribute, accepted by `<a>` element.
 */
export interface EsdsTextLinkAttributes {
  /** Applies the `esds-text-link` custom attribute. Presence attribute: pass an empty string in JSX (`esds-text-link=""`). */
  'esds-text-link'?: '' | undefined;
}

/* REACT AUGMENTATION */

// NOTE: the attribute interfaces of React 19 live in the `React` namespace (`React.ButtonHTMLAttributes`…),
// not in the `React.JSX` namespace: the augmentation must not be nested in a `namespace JSX` block,
// otherwise it would merge into phantom interfaces no JSX element references.
/* eslint-disable @typescript-eslint/no-unused-vars -- the augmented interfaces must re-declare React's
type parameters for the declarations to merge, even though they only add members through `extends` */
declare module 'react' {
  interface AnchorHTMLAttributes<T>
    extends EsdsAvatarButtonAttributes, EsdsButtonAttributes, EsdsTextLinkAttributes {}

  interface ButtonHTMLAttributes<T> extends EsdsAvatarButtonAttributes, EsdsButtonAttributes {}

  interface HTMLAttributes<T>
    extends EsdsBodyAttributes, EsdsHeadingAttributes, EsdsKbdAttributes {}
}

/* eslint-enable @typescript-eslint/no-unused-vars */
