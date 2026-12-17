# Components/CHANGELOG

> The `@lit-labs/signals` memory-leak fix is now vendored inside the package instead of being applied through a depende...

# Changelog

## 0.8.2 (2026-12-16)

### Patch Changes

- [#584](https://github.com/Infomaniak/design-system/pull/584) [`ce06a36`](https://github.com/Infomaniak/design-system/commit/ce06a36866b5a417457aea9aca2d543340dbbdbd): Fix the installation of the published package under every package manager. The 0.8.1 release declared a Yarn-only `patch:` dependency protocol: npm could not parse it and pnpm (>= 11.28.5 / 12.10.0) failed the install outright with `ERR_PNPM_UNSUPPORTED_PROTOCOL`, and even Yarn could not resolve it because the referenced patch folder was missing from the tarball. If you pinned 0.8.1, upgrade directly to 0.8.2.

  The `@lit-labs/signals` memory-leak fix is now vendored inside the package instead of being applied through a dependency patch, so it ships in every build with no reliance on the (still leaky) upstream package, and the published manifest no longer declares `@lit-labs/signals` at all — consumer type-checking is fully self-contained.

## 0.8.1 (2026-12-14)

### Patch Changes

- [#576](https://github.com/Infomaniak/design-system/pull/576) [`cb39b51`](https://github.com/Infomaniak/design-system/commit/cb39b51de99f5d637be0da4198c5cb7eb81da6c3): Fixed a memory leak where components relying on `SignalWatcher` (including `esds-avatar` and `esds-icon`) were never garbage collected after being removed from the DOM: every mounted instance was permanently retained along with its whole DOM tree, causing unbounded memory growth in views that remount components (wizards, tab switching, pagination, virtualized lists).

  The leak came from a `FinalizationRegistry` ↔ `WeakMap` retention cycle inside `@lit-labs/signals`; the dependency is now patched to release its cleanup cell when a component disconnects (reported upstream as [lit/lit#5364](https://github.com/lit/lit/issues/5364)).

- [#580](https://github.com/Infomaniak/design-system/pull/580) [`7cd7d1a`](https://github.com/Infomaniak/design-system/commit/7cd7d1a099d3c67b9e3b2ab86f28e345de9922c5): Vendored the `@lit-labs/signals` patch inside the package (`patches/`, relative `patch:` URL, shipped via `files`) so the memory-leak fix actually reaches consumers: the previous repo-root patch path only resolved inside this monorepo, making published builds of `0.8.x` fail to install outside of it.

## 0.8.0 (2026-12-08)

### Minor Changes

- [#545](https://github.com/Infomaniak/design-system/pull/545) [`53e8301`](https://github.com/Infomaniak/design-system/commit/53e83013d77e577d3f536b08393948f96ecc3b14): Typed the custom attributes in JSX on their native host elements instead of as custom element tags:

  - The custom attributes now typecheck in React on their native host elements: `<button esds-button="" square="">`, `<a esds-text-link="">`, `<kbd esds-kbd="">`, … Presence attributes are typed as `'' | undefined` — pass them as empty strings in JSX, because React 19 drops boolean-valued unknown attributes (the JSX shorthand form would silently never reach the DOM). `disabled` keeps its native boolean form where it is natively supported (`<button disabled={…}>`) and also accepts the empty-string form on other hosts.
  - The `esds-button` CSS-modifier attributes (`data-esds-button-type`, `data-esds-button-size`) are typed through the new `EsdsButtonType` and `EsdsButtonSize` unions. Each attribute is restricted to the elements its custom attribute accepts at runtime (e.g. `esds-button` only on `<button>` and `<a>`).
  - `<esds-button>`, `<esds-avatar-button>`, `<esds-body>`, `<esds-heading>`, `<esds-kbd>` and `<esds-text-link>` are no longer typed as custom element tags — they are attributes, not elements, and never rendered as tags.
  - Removed the spurious `undefined?: unknown` property the JSX type generator emitted for attributes without a backing class property (visible in `EsdsAvatarComponentProps`).
  - The `square`, `data-esds-button-type` and `data-esds-button-size` attributes of `esds-button` are now documented in the IDE contributions (JetBrains `web-types.json` and VS Code `vscode.html-custom-data.json`).

### Patch Changes

- [#544](https://github.com/Infomaniak/design-system/pull/544) [`7e4ad02`](https://github.com/Infomaniak/design-system/commit/7e4ad02a86e37ac2ba1c54b38d38d722c9edc107): `<a esds-button>` no longer forces `role="button"` on anchors: styled links keep their implicit `link` role, remain announced as links and stay in links navigation (screen-reader links list, VoiceOver rotor). Activation is native — Enter activates, Space scrolls the page (the Space→click override was removed). `disabled`/`loading` handling on anchors (`aria-disabled`, `aria-busy`, `tabindex="-1"`) and `<button esds-button>` are unchanged.

- [#527](https://github.com/Infomaniak/design-system/pull/527) [`b2bf5a5`](https://github.com/Infomaniak/design-system/commit/b2bf5a5508ee3ef725f9632ea9f24d252b484066): Add `kbd-size` modifiers (`medium`, `large`) to scale the `esds-kbd` key cap — typography, padding and gap — applied with the new `data-esds-kbd-size` attribute. `medium` is the default and can also be set explicitly. The default key gap is tightened from 4px to 2px.

## 0.7.1 (2026-11-18)

### Patch Changes

- [#457](https://github.com/Infomaniak/design-system/pull/457) [`7ce9eeb`](https://github.com/Infomaniak/design-system/commit/7ce9eeb38c68d2a48b18a16c2267b01d2d48b228): Add the new Avatar components and their design tokens, aligned with the Avatar component in the Figma file _Edelweiss – Token Core_:

  - New `esds-avatar` component supporting image, icon and initials avatars, with shape and size variants.
  - While an image is loading or failing to load, `esds-avatar` falls back to the icon, the initials or the default user icon; the new `data-image-state` attribute reflects the image loading state and drives the image-specific styles of `esds-avatar-button`.
  - New `esds-avatar-group` component to stack and group avatars.
  - New `esds-avatar-button` attribute to make an avatar interactive, with hover, focus, active and disabled states.
  - New T3 `avatar` tokens and `avatar-size` modifier contexts matching Figma: `small` (24px), `medium` (32px), `large` (40px) and `extra-large` (48px, default).
  - Stacked-avatar overlap (`avatar.group.gap`) uses the new negative spacing tokens `spacing.minus-sm` (-6px) and `spacing.minus-md` (-8px).
  - New `avatar.color.state.hover.image` / `avatar.color.state.pressed.image` tokens provide the stronger overlays used by the image variant.
  - The default initials typography (`heading.xs` emphasized) matches the 48px default size.

- [#517](https://github.com/Infomaniak/design-system/pull/517) [`c39d0bd`](https://github.com/Infomaniak/design-system/commit/c39d0bd752fc601e6ba09d80bb12703e7a5e253a): Fixed `esds-button` removing an author-defined `aria-label` from anchor buttons (`<a esds-button>`) when the element was upgraded or when its state changed. The accessible name of a button or anchor button is now never modified; the loading state is conveyed with the `aria-disabled` and `aria-busy` attributes instead.

## 0.7.0 (2026-11-04)

### Minor Changes

- [#477](https://github.com/Infomaniak/design-system/pull/477) [`42d4d3c`](https://github.com/Infomaniak/design-system/commit/42d4d3cec1f85762bfa4105565fcf4d1cda66f99): Added a new `2xl` size to the `esds-heading` custom attribute and its Tailwind utilities:

  - `[esds-heading='2xl']` applies the new `heading.2xl` design tokens (base and emphasized variants).
  - New `esds-heading-2xl` and `esds-heading-2xl-emphasized` Tailwind utilities.
  - Updated the Storybook stories: the size selector now offers `2xl`, and the `AllSizes` story covers `h1`..`h6` (`2xl`..`xs`).

### Patch Changes

- [#472](https://github.com/Infomaniak/design-system/pull/472) [`dae7600`](https://github.com/Infomaniak/design-system/commit/dae760089ce0b5dc5a80af1adcf325456e2a6568): Improve IDE support for custom attributes and native elements.

  - Custom attributes (e.g. `esds-button`) are now contributed to IDEs as attributes instead of custom element tags: they are autocompleted on any element, including native ones (e.g. `<a esds-button>`, `<button esds-button>`).
  - JetBrains IDEs now automatically detect the package's `web-types.json` (the `web-types` field previously pointed to a file that was not published).

## 0.6.0 (2026-10-26)

### Minor Changes

- [#445](https://github.com/Infomaniak/design-system/pull/445) [`ea776ff`](https://github.com/Infomaniak/design-system/commit/ea776ffdfadc49fcadf36a1f9a438b5bffcbd83d): Add the `esds-badge` web component and its design tokens.

  - New `esds-badge` component that renders a compact status badge around its slotted content (`role="status"`).
  - New `badge` component tokens (size, padding, radius, colors, font) and `badge-type` modifiers (`primary`, `neutral`).

### Patch Changes

- [#442](https://github.com/Infomaniak/design-system/pull/442) [`bf96e37`](https://github.com/Infomaniak/design-system/commit/bf96e375d3b64abeed6855e0078e17febe0597da): Added `button.size` design tokens. Square `esds-button` elements are now sized by the design system (32 px for `small`, 40 px for `medium` — also the default — and 50 px for `large`) instead of a hardcoded 50 px fallback, so they previously ignored the selected `data-esds-button-size` and always rendered 50 px.

## 0.5.1 (2026-10-14)

### Patch Changes

- [#401](https://github.com/Infomaniak/design-system/pull/401) [`ac2e53e`](https://github.com/Infomaniak/design-system/commit/ac2e53ecc05979592a16127e4513d09b0c36a322): Icon search in the Iconify API icon list now also matches icon aliases, making it easier to find icons by their alternative names.

## 0.5.0

### Minor Changes

- [#355](https://github.com/Infomaniak/design-system/pull/355) [`46ce53f`](https://github.com/Infomaniak/design-system/commit/46ce53f6a87f66cc1ae58551d3c25ef8fe53db8a): Added emphasized typography styles for headings and body text. Text emphasis is now opt-in via a new `emphasized` attribute on the `esds-heading` and `esds-body` custom attributes, new `esds-heading-{xs..xl}-emphasized` and `esds-body-{xs..lg}-emphasized` utility classes, or automatically through `<strong>` content inside a styled element.

  The `heading.{xs..xl}.font` and `body.{xs..lg}.font` tokens now expose `base` and `emphasized` variants instead of a single value; the previous flat token path was removed, so consumers referencing it must update to one of the new variants (e.g. `body.md.font.base`). The corresponding CSS custom properties were renamed accordingly (`--esds-body-md-font` becomes `--esds-body-md-font-base` / `--esds-body-md-font-emphasized`). Headings no longer default to the emphasized typography style: they now render with the base style unless emphasis is applied.

- [#328](https://github.com/Infomaniak/design-system/pull/328) [`74ba77c`](https://github.com/Infomaniak/design-system/commit/74ba77c0b11487f885660274d58a4bbab39b3179): Added the `esds-button` custom attribute, which applies the design system button styles to native `<button>` and `<a>` elements while preserving native behavior — links keep their navigation semantics and are exposed to assistive technologies as buttons with proper `aria-disabled` handling. It supports `disabled` and `loading` states, with variants selected through `data-esds-button-type` (`primary`, `secondary`, `ghost`, and their destructive variants) and `data-esds-button-size` (`small`, `medium`, `large`) attributes. The matching design tokens ship as new `button-size` and `button-type` modifiers plus button component tokens, importable per variant or all at once (e.g. `@infomaniak-design-system/tokens/css/modifiers/button-size/all.attr.css`).

- [#353](https://github.com/Infomaniak/design-system/pull/353) [`cc0b29f`](https://github.com/Infomaniak/design-system/commit/cc0b29fe89f9da9975f8426d43b5380aea632c8e): Added the `esds-kbd` custom attribute, which styles native `<kbd>` elements as keyboard keys — extra-small emphasized body typography with muted content color on a surface background, rounded with a `md` radius and a subtle `dim3` border, all driven by design tokens. The attribute can only be used on `<kbd>` elements, preserving native semantics. The element lays its content out with a flex `gap` token: multi-key shortcuts stay within a single `<kbd esds-kbd>` element, wrapping the `+` separator in a `<span>` so the keys are evenly spaced (e.g. `<kbd esds-kbd>⌘<span>+</span>K</kbd>`).

- [#353](https://github.com/Infomaniak/design-system/pull/353) [`cc0b29f`](https://github.com/Infomaniak/design-system/commit/cc0b29fe89f9da9975f8426d43b5380aea632c8e): Added the `esds-separator` component, which divides content horizontally or vertically. It exposes `role="separator"` semantics with `aria-orientation`, and can be removed from the accessibility tree with the `decorative` attribute. Its appearance is driven by the design tokens.

- [#356](https://github.com/Infomaniak/design-system/pull/356) [`92e9970`](https://github.com/Infomaniak/design-system/commit/92e9970095127ae916eebdaa2f7795f1e094a327): Added a new `focus.border.offset` token (defaults to `spacing.2xs`), exposed as the `--esds-focus-border-offset` CSS custom property. The focus effect on `esds-text-link` now offsets its outline with this token, so the focus ring no longer overlaps the link text and can be tuned via the custom property.

## 0.4.1

### Patch Changes

- [#348](https://github.com/Infomaniak/design-system/pull/348) [`cc9c9fb`](https://github.com/Infomaniak/design-system/commit/cc9c9fb7b568ebcf11c9dce93a2e21905dd30795): Fixed `<esds-icon>` crashing in Firefox ESR with `TypeError: WeakMap key Symbol("IconifyApi") must be an object`. The runtime check deciding between `WeakMap` and `Map` for shared injected defaults was stripped by the bundler's minifier, so the fix released in 0.1.1 never took effect in published builds. The feature detection is now minification-proof.

## 0.4.0

### Minor Changes

- [#313](https://github.com/Infomaniak/design-system/pull/313) [`33ed986`](https://github.com/Infomaniak/design-system/commit/33ed9862bc908b07ac00eb239917a49247139b9d): Updated the text-link component to use the restructured semantic color tokens. Added a proper focus-visible ring using the new focus component tokens, and introduced hover and active states using `color-mix` overlays with the semantic state colors. Links now display an underline on hover and active.

## 0.3.0

### Minor Changes

- d323cb0: Added `esds-heading` and `esds-body` custom attributes for applying typography styles to native HTML elements while preserving their semantic meaning. Both attributes consume the `heading` and `body` design tokens respectively, with sizes set via the attribute value (e.g. `<h1 esds-heading="xl">` or `<p esds-body="md">`).
