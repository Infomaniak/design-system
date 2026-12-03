---
'@infomaniak-design-system/components': minor
---

Typed the custom attributes in JSX on their native host elements instead of as custom element tags:

- `<button esds-button square>`, `<a esds-text-link>`, `<kbd esds-kbd>`, … now typecheck in React, with the `esds-button` CSS-modifier attributes (`square`, `data-esds-button-type`, `data-esds-button-size`) typed through the new `EsdsButtonType` and `EsdsButtonSize` unions. Each attribute is restricted to the elements its custom attribute accepts at runtime (e.g. `esds-button` only on `<button>` and `<a>`).
- `<esds-button>`, `<esds-avatar-button>`, `<esds-body>`, `<esds-heading>`, `<esds-kbd>` and `<esds-text-link>` are no longer typed as custom element tags — they are attributes, not elements, and never rendered as tags.
- Removed the spurious `undefined?: unknown` property the JSX type generator emitted for attributes without a backing class property (visible in `EsdsAvatarComponentProps`).
- The `square`, `data-esds-button-type` and `data-esds-button-size` attributes of `esds-button` are now documented in the IDE contributions (JetBrains `web-types.json` and VS Code `vscode.html-custom-data.json`).
