---
'@infomaniak-design-system/tokens': minor
---

**Breaking:** aligned color names with the Figma Token Core.

- The `aqua` and `cyan` primitive palettes swap names: `aqua` is now the sky blue (`#009cd4` at 600) and `cyan` the teal (`#0f6e77` at 600). All semantic tokens were updated so their rendered colors stay the same, but direct uses of `color.aqua.*` / `color.cyan.*` primitives (e.g. `--esds-color-aqua-600`) now return the other palette.
- The `citrus` data-viz color is replaced by `cyan` (teal): `color.*.dataviz.citrus.*` tokens and the `citrus` dataviz modifier context are renamed to `cyan`, with new values. The `citrus` primitive palette is kept.
