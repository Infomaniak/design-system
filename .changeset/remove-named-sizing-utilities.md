---
'@infomaniak-design-system/tokens': minor
---

Removed the sizing utilities resolved from the named spacing tokens: `w-*`, `h-*`, `min-w-*`, `max-w-*` and `size-*` no longer accept the spacing scale names (`w-xs` … `w-8xl`), keeping dimensions token-free as described in the new Sizing documentation page. Spacing utilities (`p-*`, `m-*`, `gap-*`) are unaffected, and arbitrary values (e.g. `w-[56px]`) keep working: capture fixed dimensions in product CSS variables when helpful and consume them with a utility (e.g. `w-(--my-fixed-width)`). Note that variant-prefixed forms (e.g. `hover:w-md`) may still compile and should be avoided.
