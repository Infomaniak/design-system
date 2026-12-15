# Designers Guide/Figma Plugins

> Infomaniak's design system Figma plugins are distributed as zip files built automatically by CI on every merge to `de...

Infomaniak's design system Figma plugins are distributed as zip files built automatically by CI on
every merge to `develop`. They are installed locally in Figma Desktop as development plugins and
are not published to the Figma Community.

- **ESDS icons** — generates the designer (16, 20, 24, 32, 40 px) and dev (24 px) versions of a 24×24px system icon.

---

## ESDS icons

The **ESDS icons** plugin generates, from a 24×24px system icon (Component, ComponentSet, or a Frame
inserted by the Lucide plugin):

- the **designer version**: an `esds/icon/<name>` ComponentSet with all sizes (16, 20, 24, 32,
  40 px), Outline and/or Filled;
- the **dev version**: 24px components `esds/icon/<name>` and `esds/icon/<name>-filled` with
  editable strokes.

It suggests a name following the icon naming convention and 10 to 12 tags for the description,
both editable before generating. Filled versions are derived automatically from the outline when
the source has no Filled variant. The source icon is never modified.

The plugin is distributed as a zip file built automatically by CI on every merge to `develop` —
install it locally in Figma Desktop as a development plugin.

### 1. Download the plugin

Open the
[plugin releases page](https://github.com/Infomaniak/design-system/releases?q=figma-plugin-icons)
and download the `esds-icons.zip` asset of the newest release.

### 2. Install it in Figma

Unzip the archive, then in Figma Desktop: **Plugins → Development → Import plugin from
manifest…** and select the unzipped `esds-icons/manifest.json`.

The plugin appears under **Plugins → Development → ESDS icons**. To generate the icon variants, follow the steps in the [icon contribution guide](../icons/icon-contribution.md#3-generate-the-icons-with-the-esds-icons-plugin).

### Update the plugin

Download the latest zip, unzip it over the previous folder and reload the plugin in Figma
(**Plugins → Development → ESDS icons → Reload**).
