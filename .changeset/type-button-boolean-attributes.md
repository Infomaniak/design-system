---
'@infomaniak-design-system/components': patch
---

Documented the `loading` and `square` attributes of `esds-button` (and `esds-avatar-button`) as booleans. The generated React types now accept the boolean form for both, matching `disabled` (`<button esds-button square loading>`), where they previously only accepted the empty-string presence form. The Storybook docs also render them as boolean toggles instead of string inputs.
