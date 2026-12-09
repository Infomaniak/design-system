---
'@infomaniak-design-system/components': patch
---

Fixed the JSX typings of the `esds-body` and `esds-heading` custom attributes: their supported text sizes are now accepted as attribute values in React (e.g. `<p esds-body="md">`) instead of being rejected as presence flags.
