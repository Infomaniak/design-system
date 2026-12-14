---
'@infomaniak-design-system/fonts': patch
'@infomaniak-design-system/tokens': patch
---

Added the new **Infomaniak Mono** font family as a variable font (weights 100–800, normal style), along with the matching `font.family.infomaniak-mono` primitive token. The bundled font file is renamed internally to Infomaniak Mono and uses the slashed zero by default.

Also added the monospace typography tokens, nested to match the Figma variable structure: `font.weight.600` / `font.weight.semibold`, `typography.mono.{xs…3xl}.{base,emphasized}` (emphasized uses the semibold weight) and the `body.mono.*` / `heading.mono.*` component tokens (CSS: `--esds-typography-mono-*`, `--esds-body-mono-*`, `--esds-heading-mono-*`).

The Tailwind integration gains the matching `esds-body-mono-*` / `esds-heading-mono-*` utilities and the `--font-mono` theme namespace, through `@infomaniak-design-system/tokens`' `tailwind.css`.
