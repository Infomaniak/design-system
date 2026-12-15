# @infomaniak-design-system/figma-plugin-icons

## 0.2.0 (2026-12-14)

### Minor Changes

- [#568](https://github.com/Infomaniak/design-system/pull/568) [`65c166a`](https://github.com/Infomaniak/design-system/commit/65c166a4d4a0065002cf0a4e8dd713245add80d7): ESDS icons Figma plugin: generate dev versions and Filled versions, name and tag icons. Frames and Groups (e.g. icons inserted by the Lucide plugin) are now accepted as sources, next to Components and ComponentSets. Generated icons are named `esds/icon/<name>`, with a name suggested from the source following the naming convention (e.g. `eye-off` → `eye-slash`) and 10 to 12 suggested tags written to the description (`@filled` added on Filled versions); both are editable before generating. Four persisted switches choose what to generate: the designer ComponentSet (16 → 40 px, Outline and/or Filled rows, reference layout with a dashed border) and the 24px dev components with live strokes (`esds/icon/<name>` and `esds/icon/<name>-filled`). Filled versions come from the source's Filled variant, or are derived automatically from the outline (closed shapes filled, inner details knocked out). The zip now also ships `LUCIDE-LICENSE.txt` for the bundled Lucide metadata.

## 0.1.0

### Minor Changes

- [#386](https://github.com/Infomaniak/design-system/pull/386) [`8706409`](https://github.com/Infomaniak/design-system/commit/87064096c155b35e044b59c055656e95f37c796f): Added the ESDS icons Figma plugin, a multi-size icon generator for the Infomaniak Design System. Given a 24×24px Component (or ComponentSet), the plugin generates scaled variants (16, 20, 24, 32, 40 px), vectorizes their strokes and assembles everything into a `[generated]` ComponentSet with `size` and `filled` variant properties. Stroke weights per size are configurable and persist per user, and stroke variables from enabled team libraries can be adopted automatically. The plugin is distributed as a GitHub Release asset (`esds-icons.zip`) and imported locally in Figma Desktop as a development plugin — it is not published to the Figma Community. See the [designer guide](https://infomaniak.github.io/design-system/storybook/main/?path=/docs/designers-guide-figma-plugins--docs) for installation and usage.
