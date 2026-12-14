---
'@infomaniak-design-system/fonts': patch
'@infomaniak-design-system/tokens': patch
---

Added the new **Infomaniak Mono** font family as a variable font (weights 100–800, normal style), along with the matching `font.family.infomaniak-mono` primitive token.

Also added the monospace typography tokens: `font.weight.600` / `font.weight.semibold`, `typography-mono.{xs…3xl}.{base,emphasized}` (emphasized uses the semibold weight) and the `mono.body.*` / `mono.heading.*` component tokens. The bundled font file is now renamed internally to Infomaniak Mono and uses the slashed zero by default.
