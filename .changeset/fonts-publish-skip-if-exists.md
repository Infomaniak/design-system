---
'@infomaniak-design-system/fonts': patch
---

Made the fonts release publishing idempotent: an already-published version is now skipped instead of failing the whole release workflow with a tag conflict.
