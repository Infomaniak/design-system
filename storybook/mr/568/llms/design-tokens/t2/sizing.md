# Design Tokens/T2/Sizing

> The Design System intentionally does not expose general-purpose dimension tokens (widths and heights). This page expl...

The Design System intentionally does not expose general-purpose dimension tokens (widths and heights).
This page explains why, lists the sizes the DS does cover, and describes what to do — as a designer or as
a developer — when a fixed size is genuinely required. The same principles apply to any other category of
values the DS voluntarily leaves uncovered, today or in the future.

## Why there are no sizing tokens

Sizes are contextual: they should adapt to their content and their container rather than follow a fixed
scale. The DS therefore keeps dimensions minimal:

- **T1 dimension primitives** exist, but as raw material for the DS team to build its own components — not
  as a product-facing sizing scale.
- **Semantic and component sizes** are exposed case by case, where a shared size genuinely makes sense:
  icon sizes (T2), avatar, badge and button sizes (T3). See "What the DS covers today" below.

On the web, no sizing utility resolves from the DS tokens: numeric utilities such as `w-8` or `w-54` are
disabled, Tailwind's default scales are reset, and the named spacing tokens feed the spacing utilities
only (`p-md`, `gap-lg`, …) — not `w-*`, `h-*` or `size-*`. Arbitrary values (`w-[56px]`) remain
available — see the [Tailwind guide](../getting-started/web/tailwind-v4.md)
for the full namespace mapping. A fixed width should be a conscious decision, not a habit.

## Prefer fluid layouts

Before reaching for a fixed size, make the layout fluid:

- Let components adapt to their content or their container.
- Use percentages and automatic dimensions (`auto`, `100%`, `max-w-full`, …) as much as possible.
- Prefer constraining (`max-width`, `min-width`) over fixing (`width`, `height`).
- Treat fixed dimensions as a last resort, not a starting point.

## When a fixed size is legitimate

### As a designer

You may fix a dimension only for product-specific cases the DS does not cover. First check whether an existing T2/T3 sizing token fits. If one does, use it.

If none fits, use a hardcoded value. _Do not create variables in product files: all variables live in the Design System library._

Annotate the value in Figma so developers know it is intentional and not a drift from the DS.

Give it a short description of its intent, for example: _"Max width of table columns in kDrive"_.

If the same value comes up in several places or across products, and is generalizable, raise it with the DS team so they can decide whether it deserves a token.

### As a developer

You may use a fixed dimension only if it is also fixed in the mockup and annotated as intentional (see above).

Avoid scattering raw arbitrary values:

```tsx
// Discouraged: an unnamed magic value, hard to find and to maintain
<div className="w-[56px]" />
```

Instead, turn hardcoded values into named constants in the product code when it helps readability or reuse, for example:

```css
:root {
  --kdrive-table-column-max-width: 56px;
}
```

```tsx
<div className="w-(--kdrive-table-column-max-width)" />
```

`w-(--kdrive-table-column-max-width)` is the Tailwind v4 shorthand for `w-[var(--kdrive-table-column-max-width)]`. The
same approach applies to `h-*`, `min-w-*`, `max-w-*` and `size-*` utilities.

These constants stay in the product codebase. They are not part of the Design System.

## What the DS covers today

<Table
  headers={['Tokens', 'Tier', 'Docs']}
  rows={[
    [
      <code>icon.size.xs → icon.size.xl</code>,
      'T2',
      <a href="icon.md">Icon</a>,
    ],
    [
      <code>avatar.size</code>,
      'T3',
      <a href="../t3/avatar.md">Avatar</a>,
    ],
    [
      <>
        <code>badge.size.content</code> <code>badge.size.dot</code>
      </>,
      'T3',
      <a href="../t3/badge.md">Badge</a>,
    ],
    [
      <>
        <code>button.size</code> <code>button.icon.size</code>
      </>,
      'T3',
      <a href="../t3/button.md">Button</a>,
    ],
  ]}
/>

If none of these fit and the size is genuinely required, follow the fixed-size path above. And if the same
need resurfaces across products, raise it with the DS team: it may deserve a token.
