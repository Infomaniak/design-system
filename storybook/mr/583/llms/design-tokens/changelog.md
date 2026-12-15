# Design Tokens/CHANGELOG

> New tokens:

# Changelog

## 0.12.0 (2026-12-14)

### Minor Changes

- [#571](https://github.com/Infomaniak/design-system/pull/571) [`e0939a5`](https://github.com/Infomaniak/design-system/commit/e0939a5a5a0bc49e2d5f1dfbb02175837d85496e): **Breaking:** aligned color names with the Figma Token Core.

  - The `aqua` and `cyan` primitive palettes swap names: `aqua` is now the sky blue (`#009cd4` at 600) and `cyan` the teal (`#0f6e77` at 600). All semantic tokens were updated so their rendered colors stay the same, but direct uses of `color.aqua.*` / `color.cyan.*` primitives (e.g. `--esds-color-aqua-600`) now return the other palette.
  - The `citrus` data-viz color is replaced by `cyan` (teal): `color.*.dataviz.citrus.*` tokens and the `citrus` dataviz modifier context are renamed to `cyan`, with new values. The `citrus` primitive palette is kept.

- [#561](https://github.com/Infomaniak/design-system/pull/561) [`56bd8b8`](https://github.com/Infomaniak/design-system/commit/56bd8b811ec1f5e98f05c51f9d564e7609b67acb): Removed the sizing utilities resolved from the named spacing tokens: `w-*`, `h-*`, `min-w-*`, `max-w-*` and `size-*` no longer accept the spacing scale names (`w-xs` … `w-8xl`), keeping dimensions token-free as described in the new Sizing documentation page. Spacing utilities (`p-*`, `m-*`, `gap-*`) are unaffected, the built-in `max-w-none` and `max-h-none` reset utilities are preserved (including variant-prefixed forms), and arbitrary values (e.g. `w-[56px]`) keep working: capture fixed dimensions in product CSS variables when helpful and consume them with a utility (e.g. `w-(--my-fixed-width)`). Note that variant-prefixed forms (e.g. `hover:w-md`) may still compile and should be avoided.

### Patch Changes

- [#569](https://github.com/Infomaniak/design-system/pull/569) [`0bed2da`](https://github.com/Infomaniak/design-system/commit/0bed2daa3cdc2b381e839caabbb0caaa3c9bde98): Adjusted the dark theme neutral border colors: `color.border.dim1` to `dim4` are now one gray step darker (`gray.500`, `gray.600`, `gray.700`, `gray.800`), matching the updated Figma Token Core.

## 0.11.0 (2026-12-08)

### Minor Changes

- [#530](https://github.com/Infomaniak/design-system/pull/530) [`151ba3b`](https://github.com/Infomaniak/design-system/commit/151ba3bf031bdb6935c019a0fcbaf2ff3674e7fa): **Breaking:** brand background and foreground tokens now come in three dimensions, mirroring the data-viz palette. Existing values become `dim1`:

  - `color.background.brand` → `color.background.brand.dim1` (`--esds-color-background-brand` → `--esds-color-background-brand-dim1`)
  - `color.content.on.brand` → `color.content.on.brand.dim1` (`--esds-color-content-on-brand` → `--esds-color-content-on-brand-dim1`)
  - Per-product tokens follow the same rule, e.g. `color.background.brand.mail` → `color.background.brand.mail.dim1`.

  New tokens:

  - `color.background.brand.dim2` / `dim3`: soft and subtle brand backgrounds.
  - `color.content.on.brand.dim2` / `dim3`: foreground colors for those backgrounds.
  - `color.border.on.brand.dim1` / `dim2` / `dim3`: borders placed on brand backgrounds (`dim1` is transparent).

  All of them resolve per product through the `product` modifier. `color.border.brand` and `color.content.brand` are unchanged. The button tokens now reference `dim1`, so buttons look the same.

- [#527](https://github.com/Infomaniak/design-system/pull/527) [`b2bf5a5`](https://github.com/Infomaniak/design-system/commit/b2bf5a5508ee3ef725f9632ea9f24d252b484066): Add `kbd-size` modifiers (`medium`, `large`) to scale the `esds-kbd` key cap — typography, padding and gap — applied with the new `data-esds-kbd-size` attribute. `medium` is the default and can also be set explicitly. The default key gap is tightened from 4px to 2px.

- [#533](https://github.com/Infomaniak/design-system/pull/533) [`d2d2f5b`](https://github.com/Infomaniak/design-system/commit/d2d2f5b6b083b8262ae4b4ba605d7580d330ba59): Modifier scopes (theme, product, …) now re-resolve token aliases per element: a modifier applied to an element also applies to all its descendants, whatever the nesting order, without redeclaring the tokens that depend on the overridden ones. Modifier CSS files now only contain the values the context actually changes, making them smaller. Aliases never overridden by any modifier stay declared once on `:root`.

- [#524](https://github.com/Infomaniak/design-system/pull/524) [`0bc75fd`](https://github.com/Infomaniak/design-system/commit/0bc75fd0337bc9237dd34e4dcca838d4dabed4fd): **Breaking:** renamed three primitive color hues to match the Figma Token Core naming. Color values are unchanged, only names move:

  - `color.indigo.*` → `color.cobalt.*`
  - `color.purple.*` → `color.indigo.*`
  - `color.violet.*` → `color.purple.*`

  The violet data-viz palette is renamed accordingly: `color.{background,border,content}.dataviz.violet.*` and `color.{border,content}.on.dataviz.violet.*` become `…dataviz.purple.*`, and the `violet` dataviz context becomes `purple`.

  Semantic brand tokens (kDrive, Security, Contacts, visited links) keep their names and colors. If you use the primitive CSS variables directly, update them: `--esds-color-indigo-*` now holds the former purple values and `--esds-color-purple-*` the former violet values.

### Patch Changes

- [#554](https://github.com/Infomaniak/design-system/pull/554) [`64ba6e5`](https://github.com/Infomaniak/design-system/commit/64ba6e55dba86497255e264fa84ed73034b72286): Updated the `pink` color palette (50–950) to match the Figma Token Core. Every token built on it picks up the new values, including the Mail brand colors and the pink data-viz colors.

## 0.10.0 (2026-11-18)

### Minor Changes

- [#515](https://github.com/Infomaniak/design-system/pull/515) [`f174bed`](https://github.com/Infomaniak/design-system/commit/f174bed2401dca3c705cea8c19a61c3b6c4cf32b): Updated the data-viz palette, aligning it with the Figma Token Core:

  - **Breaking:** the `purple` data-viz color is replaced by `citrus`, a new lime-green that stands apart from `emerald`. All `color.*.dataviz.purple.*` tokens are renamed to `color.*.dataviz.citrus.*`, and the `dataviz` modifier value `purple` becomes `citrus`. The `color.purple.*` primitives are unchanged.
  - On strong citrus backgrounds (`dim1`), text now uses `color.citrus.950` in light theme for readable contrast.
  - Added `brown` and `magenta` data-viz colors (background, content and border tokens, plus `dataviz` modifier values).
  - Added the `color.brown.*`, `color.magenta.*` and `color.citrus.*` primitive palettes (50 to 950).

- [#512](https://github.com/Infomaniak/design-system/pull/512) [`bed9b58`](https://github.com/Infomaniak/design-system/commit/bed9b5893f9ebcf2225b1eafaa9b9a44fe73162f): **Breaking:** shadow tokens are now real DTCG composite tokens (`$type: "shadow"`), aligning the code tokens with Figma Token Core:

  - `shadow.{xs,sm,md,lg,xl,2xl}` are single tokens whose value holds the offset, blur, spread and color: `--esds-shadow-md` now contains the full `box-shadow` value (e.g. `0px 2px 4px -1px var(--esds-color-shadow)`).
  - The per-axis sub-tokens are removed (`shadow.{size}.{x,y,blur,spread,color}` → `--esds-shadow-md-x`, …), as well as the T1 primitives `shadow.1`–`shadow.6` (`--esds-shadow-1-x`, …).
  - The shadow color is now the semantic token `color.shadow` (`--esds-color-shadow`), overridden by the themes (gray.700 in light, gray.500 in dark, both at 30% opacity), referenced by every shadow: `--esds-color-shadow-md` is removed.
  - The 30% opacity now lives in `color.shadow` (previously `color.gray.400` at 6–14% in the light theme and `color.gray.950` at 6–14% in the dark theme), giving more visible elevation.
  - New T1 primitives: `blur.{1,2,6,10,50}`, `dimension.25` and `dimension.minus-{1,3,6,12}`.
  - Removed the now-unused alpha primitives `color.gray.400-{6,8,10,14}` and `color.gray.950-{6,8,10,14}`.
  - The Tailwind output now binds the `--shadow-*` theme namespace to the tokens: Tailwind's built-in shadow scale is cleared and the `shadow-{xs,sm,md,lg,xl,2xl}` utilities resolve to `--esds-shadow-*`, staying theme-swappable.

  Offsets, blur and spread values are unchanged.

- [#509](https://github.com/Infomaniak/design-system/pull/509) [`1c5ab84`](https://github.com/Infomaniak/design-system/commit/1c5ab8470028acb2edf588a1b218d35faa191053): Reset Tailwind's default container scale in the generated Tailwind CSS, so sizing utilities resolve exclusively from the design tokens' spacing scale:

  - `w-3xs`, `min-w-3xs` and other names outside the spacing scale no longer fall back to Tailwind's default container values (e.g. `w-3xs` was 256px), eliminating the mixed, inconsistent sizing scale.
  - Container query variants (`@sm:`, `@max-md:`, ...) no longer compile against Tailwind's default container values; they will work again once container-related tokens are bound to the `--container-*` namespace. In the meantime, use arbitrary values instead, e.g. `@min-[28rem]:hidden` / `@max-[48rem]:hidden` (note: future container token bindings will require literal values, as Tailwind rejects `var()` references in container query conditions).

- [#510](https://github.com/Infomaniak/design-system/pull/510) [`873f4f4`](https://github.com/Infomaniak/design-system/commit/873f4f4843af97d18d9dce6b240bc77389f25a06): Fixed the 6xl font size to 56px, aligning it with the Figma Token Core:

  - Replaced the primitive token `font.size.52` (3.25rem) with `font.size.56` (3.5rem).
  - `font.size.6xl` now references `font.size.56`, so `text.6xl`, `typography.6xl.*` and `heading.2xl` render at 56px (line-height unchanged at 60px).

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

- [#492](https://github.com/Infomaniak/design-system/pull/492) [`404d989`](https://github.com/Infomaniak/design-system/commit/404d9891c29a9b1b12717f92961d38d80981bd26): Added a new `modifiers/all.attr.css` output, which imports the attribute CSS of every modifier into a single file. Consumers can now apply all modifiers at once instead of importing each modifier's `all.attr.css` individually:

  ```css
  @import '@infomaniak-design-system/tokens/css/modifiers/all.attr.css';
  ```

- [#497](https://github.com/Infomaniak/design-system/pull/497) [`49a9b1f`](https://github.com/Infomaniak/design-system/commit/49a9b1f11ef3ea893d4b886fafe3deaf640787ff): Fixed the badge dot size: `badge.size.dot` now resolves to 8px (`{dimension.8}`) instead of 4px, aligning it with the Badge component in Figma.

- [#520](https://github.com/Infomaniak/design-system/pull/520) [`4d7ba99`](https://github.com/Infomaniak/design-system/commit/4d7ba99f8079a59db8a19e3dc68861bceb2afed3): Fixed the `color.border.on.feedback.{error,information,neutral,success,warning}.dim1` semantic color tokens: they now resolve to white (as designed in Figma) instead of transparent, so borders drawn on strong (dim1) feedback backgrounds render consistently with the light theme.

- [#494](https://github.com/Infomaniak/design-system/pull/494) [`a35b793`](https://github.com/Infomaniak/design-system/commit/a35b793946a08823b894dea035e345c5cd2c6fff): State overlay colors (hover, pressed and selected, in soft, medium and strong intensities) are now expressed on the theme modifiers as their base color (`color.blue.900` in light, `color.gray.50` in dark) with an exact opacity percentage, matching Figma, instead of pointing to pre-computed alpha primitives. Resolved alphas become exact (e.g. 6% instead of ~5.9%); the visual rendering is unchanged.

- [#498](https://github.com/Infomaniak/design-system/pull/498) [`8587118`](https://github.com/Infomaniak/design-system/commit/858711882b25820ee40ecaae549cb18b27c3692f): Synced new tokens from Figma (Token Core):

  - Added the `dimension.6`, `dimension.28` and `dimension.85` primitives.
  - Added `color.background.backdrop` (black at 50% opacity, in both light and dark themes) for overlays displayed behind modals and dialogs.
  - Added light/dark theme values for `color.border.dim1` and the `color.border.on.dataviz.*.dim1` tokens, matching the Figma theme collection. Resolved values are unchanged.

## 0.9.0 (2026-11-04)

### Minor Changes

- [#482](https://github.com/Infomaniak/design-system/pull/482) [`9050b63`](https://github.com/Infomaniak/design-system/commit/9050b63295f7b0ce0192a42d7912bd7242db5308): Added border width token bindings to the generated Tailwind CSS:

  - `--border-width-*` variables are emitted in the `@theme` block, so utilities such as `border-xs`, `border-md`, `border-t-lg` or `border-b-sm` resolve against the design tokens (all side variants included).
  - Numeric border width utilities are blocked to keep border widths token-driven: `border-0`, `border-2`, `border-4`, `border-8` and every side variant (`border-t-2`, `border-x-4`, ...).
  - Editor suggestions for the removed numeric values may still appear (hardcoded in Tailwind's engine).

- [#486](https://github.com/Infomaniak/design-system/pull/486) [`9cb4e3f`](https://github.com/Infomaniak/design-system/commit/9cb4e3f8d66dc2d6256f11f15fb22b3fa50c476e): Added outline token bindings to the generated Tailwind CSS:

  - `outline-{name}` color utilities (e.g. `outline-dim1`, `outline-feedback-error`) now resolve against the border color tokens, including opacity modifiers (`outline-dim1/50`) and variants (`hover:outline-dim1`).
  - `outline-xs`, `outline-sm`, `outline-md` and `outline-lg` width utilities resolve against the border width scales (the `none` scale is skipped to keep the built-in `outline-none` style utility untouched).
  - Numeric outline width utilities are blocked to keep outline widths token-driven: `outline-0`, `outline-1`, `outline-2`, `outline-4`, `outline-8`. Other bare values (`outline-3`, `outline-16`, ...) remain available (hardcoded in Tailwind's engine).
  - Corrected the Tailwind class names reported for the background, content and border color tokens in the generated documentation (the previously reported names, which included the token category, did not compile).

- [#476](https://github.com/Infomaniak/design-system/pull/476) [`96d58a4`](https://github.com/Infomaniak/design-system/commit/96d58a428fa156c99544cbd973dcd193798f143b): Sync DTCG tokens from the Figma export:

  - Renamed the primitive `scale` tokens to `dimension`; all values are unchanged (including `50`), references now point to `{dimension.N}`.
  - Added `dim1` feedback color variants (success, warning, error, information, neutral) for light and dark themes.
  - Added italic font weight tokens (`weight.400-italic`, `weight.500-italic`).
  - Badge tokens now use the new `dim1` feedback colors (background and content).

- [#482](https://github.com/Infomaniak/design-system/pull/482) [`a6575f8`](https://github.com/Infomaniak/design-system/commit/a6575f8ebb802e5fa0d1a2a06080610ea7dd6b03): Bound the opacity and spacing token namespaces to the generated Tailwind CSS, and locked numeric utility scales to the design tokens:

  - `--opacity-*` and `--spacing-*` variables are emitted in the `@theme` block, so utilities such as `opacity-subtle` or `p-md` resolve against the design tokens.
  - Numeric spacing utilities are disabled (the `--spacing` base scale is reset to `initial`): `p-4`, `w-8`, `gap-2` and similar no longer generate; use the token names instead (`p-md`, `w-xl`, `gap-2xl`, ...).
  - Numeric opacity utilities are blocked (`opacity-0` through `opacity-100` by 5); arbitrary values such as `opacity-[0.4]` keep working.
  - Editor suggestions for the removed numeric values may still appear (hardcoded in Tailwind's engine); variant-prefixed forms (e.g. `hover:opacity-50`) still compile for the same reason.

- [#477](https://github.com/Infomaniak/design-system/pull/477) [`6f4ad3e`](https://github.com/Infomaniak/design-system/commit/6f4ad3edfd767f667582d1e4bd9a158f086b7560): Added a new 6xl typography size (font.size.52 / font.line-height.60) to the token core and every Figma collection:

  - Added primitive tokens `font.size.52` (3.25rem) and `font.line-height.60` (60px).
  - Added semantic tokens `font.size.6xl`, `font.line-height.6xl`, the `text.6xl` preset, and the `typography.6xl.base` / `typography.6xl.emphasized` presets (regular and medium weights).
  - Added the `heading.2xl` component token style referencing the new 6xl typography (regular and medium weights).

### Patch Changes

- [#473](https://github.com/Infomaniak/design-system/pull/473) [`112b995`](https://github.com/Infomaniak/design-system/commit/112b995ed5dba7865d817cfc32fe55d7cc572f0f): Added support for opacity (alpha) on color tokens in the generated iOS (Swift) tokens. Colors whose components or alpha reference other tokens are now emitted as `Color.opacity(...)` expressions, and opacity tokens are no longer excluded from the Swift output.

  Color tokens are now excluded from the Kotlin output by token type instead of by name, and are exported to Figma as DTCG color objects (`{ colorSpace, components, alpha }`) instead of hex strings. On the web, color tokens whose components or alpha reference other tokens are emitted using the CSS relative color syntax (ex: `rgb(from var(--color-red) r g b / var(--opacity-20))`).

- [#474](https://github.com/Infomaniak/design-system/pull/474) [`c3bcded`](https://github.com/Infomaniak/design-system/commit/c3bcded9eecc7ce23a7968822357a45553c79e90): Fixed Tailwind tooling resolution of spacing and radius tokens in the generated Tailwind CSS: `--spacing` and `--radius-*` are now emitted in a non-inline `@theme` block instead of `@theme inline`, so utilities such as `w-8` or `rounded-xs` reference `var(--spacing)` / `var(--radius-xs)` and the variables stay exposed on the Theme object for value-resolution tooling (linters, IntelliSense, equivalence checkers). No rendering change: values are identical at runtime and dark/light theming is unaffected (colors remain inline).

## 0.8.0 (2026-10-26)

### Minor Changes

- [#445](https://github.com/Infomaniak/design-system/pull/445) [`ea776ff`](https://github.com/Infomaniak/design-system/commit/ea776ffdfadc49fcadf36a1f9a438b5bffcbd83d): Add the `esds-badge` web component and its design tokens.

  - New `esds-badge` component that renders a compact status badge around its slotted content (`role="status"`).
  - New `badge` component tokens (size, padding, radius, colors, font) and `badge-type` modifiers (`primary`, `neutral`).

### Patch Changes

- [#432](https://github.com/Infomaniak/design-system/pull/432) [`bb3203c`](https://github.com/Infomaniak/design-system/commit/bb3203ce13aea5a2a8186d4658d4a92af5779078): Added a new `50` value to the scale token, usable for width/height sizing.

- [#460](https://github.com/Infomaniak/design-system/pull/460) [`3814fd1`](https://github.com/Infomaniak/design-system/commit/3814fd1d10863a74ad7ec9f27f501d985fbb19c4): Added Tailwind CSS variables for icon sizes: semantic `icon.size` tokens are now exposed as `--text-icon-*` variables, so icon sizes can be applied through `text-icon-*` utilities.

- [#442](https://github.com/Infomaniak/design-system/pull/442) [`bf96e37`](https://github.com/Infomaniak/design-system/commit/bf96e375d3b64abeed6855e0078e17febe0597da): Added `button.size` design tokens. Square `esds-button` elements are now sized by the design system (32 px for `small`, 40 px for `medium` — also the default — and 50 px for `large`) instead of a hardcoded 50 px fallback, so they previously ignored the selected `data-esds-button-size` and always rendered 50 px.

- [#455](https://github.com/Infomaniak/design-system/pull/455) [`ec0df07`](https://github.com/Infomaniak/design-system/commit/ec0df0708ee2dfb8551a92842550e591a2513669): Publishing tokens to the iOS and Android repositories now deletes the previous `esds/tokens/*` branches from the same release channel (`rc`, `dev`, or prod), which also closes their pull requests.

- [#431](https://github.com/Infomaniak/design-system/pull/431) [`a2649a1`](https://github.com/Infomaniak/design-system/commit/a2649a162f98f4fb9f00a2d644a2e6e7b46fa6a8): Added the "do not edit directly" auto-generated header to the Kotlin `build.gradle.kts` files, matching the other generated outputs.

- [#430](https://github.com/Infomaniak/design-system/pull/430) [`9f46096`](https://github.com/Infomaniak/design-system/commit/9f46096020e13d5684a2c339a6e80f2fc63141b1): `esds-body` and `esds-heading` Tailwind typography classes are now defined as Tailwind v4 custom utilities (`@utility`) instead of component-layer classes. They can be combined with Tailwind variants (e.g. `hover:`, `md:`) and participate correctly in Tailwind's utility ordering. Class names are unchanged.

- [#440](https://github.com/Infomaniak/design-system/pull/440) [`ada09b1`](https://github.com/Infomaniak/design-system/commit/ada09b14bf035fac732f74b39239112132e36261): Synced DTCG tokens with the latest Figma export: borders rendered on strong (dim1) feedback backgrounds are now transparent in both light and dark themes, instead of white in light theme and dark 950 shades in dark theme. Strong feedback surfaces no longer draw an outline. The theme modifier overrides for these borders were removed accordingly; the `color.border.on.feedback.*.dim1` token paths are unchanged.

## 0.7.0 (2026-10-14)

### Minor Changes

- [#414](https://github.com/Infomaniak/design-system/pull/414) [`27d9550`](https://github.com/Infomaniak/design-system/commit/27d955011ecf63cec0a9e965f63381d516d44d12): Flatten feedback border tokens and add on-feedback border tokens.

  - Removed `color.border.feedback.{error,success,warning,information,neutral}.dim1` and `.dim2` tokens: each feedback border color is now a single token (`color.border.feedback.{error,success,warning,information,neutral}`), resolving to the former `dim1` (strong) value in both light and dark themes.
  - Added `color.border.on.feedback.{success,warning,error,information,neutral}.dim1`, `.dim2` and `.dim3` tokens for borders rendered on top of feedback backgrounds.
  - Updated the `secondary-destructive` button modifier to reference the flattened `color.border.feedback.error` token.

- [#407](https://github.com/Infomaniak/design-system/pull/407) [`31cebf9`](https://github.com/Infomaniak/design-system/commit/31cebf93babc179b5272d055a69de650d77d2397): Kotlin tokens are now generated for Kotlin/Compose Multiplatform: sources are emitted in the `commonMain` source set (`src/commonMain/kotlin`) instead of `src/main/kotlin`, and theme modules' `build.gradle.kts` now declare their namespace inside a `kotlin { android { ... } }` block.

- [#411](https://github.com/Infomaniak/design-system/pull/411) [`2ded88c`](https://github.com/Infomaniak/design-system/commit/2ded88cfe25973e73b2248dfa3361b68dee6434f): Removed the Material token tier. All Material-specific tokens and build outputs are gone, including the CSS files under `dist/web/css/material/` and the Material Theme Builder documentation page. Import the standard tokens instead (`dist/web/css/tokens.root.css`, `dist/web/css/modifiers/…`).

- [#412](https://github.com/Infomaniak/design-system/pull/412) [`1cce78b`](https://github.com/Infomaniak/design-system/commit/1cce78bb54ccfec85ab21b61cf81fd6b60e0eb1c): Synced DTCG tokens from the latest Figma export. Data-viz border tokens were restructured to match the data-viz foreground structure:

  - `color.border.dataviz.<hue>` is now a single token (holding the former `dim1` value), replacing the `dim1`/`dim2` variants. Orange and yellow borders moved from the 600 to the 500 shade, aligning with their data-viz foreground colors.
  - Added `color.border.on.dataviz.<hue>.{dim1,dim2,dim3}` tokens for borders drawn on data-viz backgrounds: no border (`transparent`) on strong backgrounds, and theme-aware shades on soft (`dim2`) and subtle (`dim3`) backgrounds.

  Consumers referencing the removed `--esds-color-border-dataviz-<hue>-dim1` / `-dim2` CSS custom properties must update to the new token paths.

- [#404](https://github.com/Infomaniak/design-system/pull/404) [`98b912f`](https://github.com/Infomaniak/design-system/commit/98b912f2415544cf5d1d6c68035e538461f02340): Tailwind tokens now ship state helpers: any `bg-` token can be suffixed with `-state-[state-token-name]` to blend a background color with a state color.

  _Example:_ `active:bg-brand-state-selected-strong` applies the `color.state.selected-strong` state token over the `color.background.brand` background token.

### Patch Changes

- [#408](https://github.com/Infomaniak/design-system/pull/408) [`50d1305`](https://github.com/Infomaniak/design-system/commit/50d1305ca55dabc7295867c973562047b585d805): All button types now expose `color.state.hover` and `color.state.pressed` tokens: primary buttons blend the `medium` state intensity over their background, while secondary and ghost buttons use the `soft` intensity, so hover and pressed states can be applied consistently across button variants.

- [#405](https://github.com/Infomaniak/design-system/pull/405) [`d4153bf`](https://github.com/Infomaniak/design-system/commit/d4153bf9698f01109b50d370ed429d82413789cd): Kotlin tokens now include opacity tokens, which were previously excluded from the generated output.

- [#406](https://github.com/Infomaniak/design-system/pull/406) [`fc0e48a`](https://github.com/Infomaniak/design-system/commit/fc0e48ace2199df1c6a9574e6e9a8c38452f9d3d): Synced design tokens with the latest Figma export. Pressed overlays are now more pronounced (interaction opacity raised from 16% to 30%), the light-theme warning feedback background uses a softer orange, and the dark-theme surface color was lightened. Disabled secondary buttons now keep their border instead of losing it. New primitive alpha shades `color.gray.50-30` and `color.blue.900-30` are available, and semantic brand and data-viz tokens now reference their dedicated semantic tokens for more consistent theming.

## 0.6.1

### Patch Changes

- [#393](https://github.com/Infomaniak/design-system/pull/393) [`1ce27c3`](https://github.com/Infomaniak/design-system/commit/1ce27c3515cbd5bad61ada5ecf629e770d61c1f3): Android token publish branches now record the published package version in `package-versions.json`, and their commit messages and pull requests use a `package@version` format instead of "Update to version".

- [#392](https://github.com/Infomaniak/design-system/pull/392) [`79575a9`](https://github.com/Infomaniak/design-system/commit/79575a980723d625277bd33fbbc2ce9fa7dac72c): iOS token publish branches now record the published package version in `package-versions.json`, and their commit messages and GitHub releases use a `package@version` format instead of "Update to version".

## 0.6.0

### Minor Changes

- [#355](https://github.com/Infomaniak/design-system/pull/355) [`46ce53f`](https://github.com/Infomaniak/design-system/commit/46ce53f6a87f66cc1ae58551d3c25ef8fe53db8a): Added emphasized typography styles for headings and body text. Text emphasis is now opt-in via a new `emphasized` attribute on the `esds-heading` and `esds-body` custom attributes, new `esds-heading-{xs..xl}-emphasized` and `esds-body-{xs..lg}-emphasized` utility classes, or automatically through `<strong>` content inside a styled element.

  The `heading.{xs..xl}.font` and `body.{xs..lg}.font` tokens now expose `base` and `emphasized` variants instead of a single value; the previous flat token path was removed, so consumers referencing it must update to one of the new variants (e.g. `body.md.font.base`). The corresponding CSS custom properties were renamed accordingly (`--esds-body-md-font` becomes `--esds-body-md-font-base` / `--esds-body-md-font-emphasized`). Headings no longer default to the emphasized typography style: they now render with the base style unless emphasis is applied.

- [#328](https://github.com/Infomaniak/design-system/pull/328) [`74ba77c`](https://github.com/Infomaniak/design-system/commit/74ba77c0b11487f885660274d58a4bbab39b3179): Added the `esds-button` custom attribute, which applies the design system button styles to native `<button>` and `<a>` elements while preserving native behavior — links keep their navigation semantics and are exposed to assistive technologies as buttons with proper `aria-disabled` handling. It supports `disabled` and `loading` states, with variants selected through `data-esds-button-type` (`primary`, `secondary`, `ghost`, and their destructive variants) and `data-esds-button-size` (`small`, `medium`, `large`) attributes. The matching design tokens ship as new `button-size` and `button-type` modifiers plus button component tokens, importable per variant or all at once (e.g. `@infomaniak-design-system/tokens/css/modifiers/button-size/all.attr.css`).

- [#353](https://github.com/Infomaniak/design-system/pull/353) [`cc0b29f`](https://github.com/Infomaniak/design-system/commit/cc0b29fe89f9da9975f8426d43b5380aea632c8e): Added the `esds-kbd` custom attribute, which styles native `<kbd>` elements as keyboard keys — extra-small emphasized body typography with muted content color on a surface background, rounded with a `md` radius and a subtle `dim3` border, all driven by design tokens. The attribute can only be used on `<kbd>` elements, preserving native semantics. The element lays its content out with a flex `gap` token: multi-key shortcuts stay within a single `<kbd esds-kbd>` element, wrapping the `+` separator in a `<span>` so the keys are evenly spaced (e.g. `<kbd esds-kbd>⌘<span>+</span>K</kbd>`).

- [#353](https://github.com/Infomaniak/design-system/pull/353) [`cc0b29f`](https://github.com/Infomaniak/design-system/commit/cc0b29fe89f9da9975f8426d43b5380aea632c8e): Added the `esds-separator` component, which divides content horizontally or vertically. It exposes `role="separator"` semantics with `aria-orientation`, and can be removed from the accessibility tree with the `decorative` attribute. Its appearance is driven by the design tokens.

- [#356](https://github.com/Infomaniak/design-system/pull/356) [`92e9970`](https://github.com/Infomaniak/design-system/commit/92e9970095127ae916eebdaa2f7795f1e094a327): Added a new `focus.border.offset` token (defaults to `spacing.2xs`), exposed as the `--esds-focus-border-offset` CSS custom property. The focus effect on `esds-text-link` now offsets its outline with this token, so the focus ring no longer overlaps the link text and can be tuned via the custom property.

- [#375](https://github.com/Infomaniak/design-system/pull/375) [`ae6dd7d`](https://github.com/Infomaniak/design-system/commit/ae6dd7d2ed43a1d4921c42f628b202a06a9b78ea): Added a new `all.attr.css` output for each modifier, which imports the attribute CSS of all its contexts into a single file. Consumers can now import one file per modifier (e.g. `modifiers/button-size/all.attr.css`) instead of listing every context variant individually.

- [#365](https://github.com/Infomaniak/design-system/pull/365) [`a81efb7`](https://github.com/Infomaniak/design-system/commit/a81efb7e54df053baaa2384cd3afb60b650f6ed4): Synced DTCG tokens from the latest Figma export.

  - Added subtle `dim3` data-viz variants: new `color.background.dataviz.*.dim3` backgrounds and matching `color.content.on.dataviz.*.dim3` foregrounds, plus per-hue `color.content.dataviz.*` foreground tokens, available in both themes and the dataviz overrides.
  - Softened the strong `dim1` data-viz backgrounds (`600` → `500` shades) and re-paired the `dim1`/`dim2` foregrounds placed on them for proper contrast in light and dark themes.
  - Feedback foregrounds on strong backgrounds are now white; the tinted shades moved to the `dim2` variants and new `dim3` foregrounds were added.
  - Lightened the `error`, `success`, `warning`, `information` and `neutral` interaction-state content colors (`700` → `600` shades; `warning` now `orange.500`).

- [#362](https://github.com/Infomaniak/design-system/pull/362) [`f1cbc10`](https://github.com/Infomaniak/design-system/commit/f1cbc102707535eb8b0869351eff9ce26e391812): Synced DTCG tokens from the latest Figma export.

  - Added `soft` overlay tokens for hover, pressed and selected states (`color.state.hover.soft`, `color.state.pressed.soft`, `color.state.selected.soft`), with light and dark theme values, backed by new 6% alpha primitives `blue.900-6` and `gray.50-6`.

### Patch Changes

- [#380](https://github.com/Infomaniak/design-system/pull/380) [`7bcc0ea`](https://github.com/Infomaniak/design-system/commit/7bcc0eabc111ea6403e95a05a34221e5652149e9): Synced DTCG tokens from the latest Figma export.

  - Refreshed the `red` color ramp (all 10 shades updated to the new reds).
  - Darkened the strong (`dim1`) feedback backgrounds (`color.background.feedback.*.dim1`): `success`/`warning`/`error`/`information` moved one shade darker, `neutral` now `gray.500`.
  - Lightened the selected-state and focus overlays (`color.selected.*`): `20%/40%/80%` opacities replaced by `6%/12%/60%`, with matching theme shadow adjustments.
  - Swapped the light-theme elevated surfaces: `background.elevation.raised` is now `gray.50` and `background.elevation.overlay` is white.
  - Unified `color.border.dim1` to `gray.400` in both themes (previously `gray.500` in dark mode).

## 0.5.0

### Minor Changes

- [#250](https://github.com/Infomaniak/design-system/pull/250) [`c4a1614`](https://github.com/Infomaniak/design-system/commit/c4a1614e0a9eeacb870becb5139c0a8b295aa918): Introducing `@infomaniak-design-system/fonts`, a new package distributing the Infomaniak Sans typeface (variable TTFs, woff2 files, and ready-to-use CSS), along with the tooling to build and publish font updates.

  The design system's base typography now uses Infomaniak Sans: the semantic `font.family.base` token points to the new `font.family.infomaniak-sans` primitive instead of Suisse Int'l.
  Load the fonts via own hosting to render text with the intended typeface.

- [#349](https://github.com/Infomaniak/design-system/pull/349) [`763bdfc`](https://github.com/Infomaniak/design-system/commit/763bdfc794816ac86c8f9b7f9fbf608d69f8357e): Feedback `foreground` tokens (success, warning, error, information) are now split into `dim1` and `dim2` variants instead of a single value. Consumers referencing the previous flat token path must update to one of the new variants.

  Selected state overlay (`medium`) opacity increased from 12% to 40% for stronger selection feedback. New primitive blue shades (`900-20`, `900-40`) and an `xs` border-radius size are now available.

### Patch Changes

- [#337](https://github.com/Infomaniak/design-system/pull/337) [`755ea1f`](https://github.com/Infomaniak/design-system/commit/755ea1f763e269e3de03895b879b9d0ab233a623): Fixed the dark mode `color-bg-feedback-warning` dim2 token, which referenced the wrong color family (red instead of orange). The warning background now renders with the intended orange shade in dark mode.

## 0.4.0

### Minor Changes

- [#320](https://github.com/Infomaniak/design-system/pull/320) [`c63aba2`](https://github.com/Infomaniak/design-system/commit/c63aba26b422d7391d35b8f3ca4080fed78a55ce): Added new semantic feedback color tokens:

  - New `information` and `neutral` color groups across backgrounds (dim1, dim2, dim3), foregrounds, borders, and interaction states, available in both light and dark themes.
  - New `dim3` (subtle) background variants for the `success`, `warning`, and `error` feedback colors.
  - Aligned the dark theme error feedback background with the light theme for visual consistency.

- [#308](https://github.com/Infomaniak/design-system/pull/308) [`b59d9bd`](https://github.com/Infomaniak/design-system/commit/b59d9bd4f74ad883d877c4bd799113c35366d262): Separate Tailwind CSS v4 integration: the `tailwind.css` stylesheet maps all design tokens to Tailwind theme namespaces (`--color-*`, `--font-*`, `--text-*`, `--font-weight-*`, `--tracking-*`, `--radius-*`, `--blur-*`) via `@theme inline`. New `esds-heading-*` and `esds-body-*` utility classes are also available to apply typography text styles directly through Tailwind.

- [#310](https://github.com/Infomaniak/design-system/pull/310) [`9e6f59c`](https://github.com/Infomaniak/design-system/commit/9e6f59c5bcef0b330c1edf57a155cb0f6911e0ca): Restructured the semantic color tokens: removed the `default`, `hover`, `pressed`, and `selected` interaction states from background, border, content, and brand tokens. The previous `default` value now lives directly on the token (e.g. `color.background.elevation.sunken` instead of `color.background.elevation.sunken.default`). Consumers must update any references to the removed state variants.

  Introduced a `$root` token concept for shared base values across themed tokens, with matching export support in the Figma and Swift build outputs.

  Added new semantic background tokens: per-product brand colors (including Euria), feedback colors (success, warning, error) with `dim1`/`dim2` variants, and data-visualization backgrounds across hues.

  Added new alpha-variant primitive colors (e.g. `color.blue.50-12`, `color.blue.900-80`).

  Removed the unused `shadow.0` primitive token and simplified the text-link component tokens to `content.color.default` and `content.color.visited`.

## 0.3.0

### Minor Changes

- 2b185c3: Improved Tailwind token generation to map color tokens to their corresponding Tailwind utilities. Color tokens prefixed with `background`, `border`, and `content` now generate `background-color-*`, `border-color-*`, and `text-color-*` utility classes respectively, instead of the generic `color-*` class, producing more idiomatic Tailwind output.
- 6c2a24e: Split the T3 `typography` token set into separate `body` and `heading` component tokens, and introduced a new T2 `typography` set covering sizes `xs`–`5xl` with `base` and `emphasized` weight variants. Added typography documentation with a font preview component. Fixed a missing `error.dim1.default` color token in light and dark themes.
