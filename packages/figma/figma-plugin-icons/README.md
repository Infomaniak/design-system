# ESDS icons — Figma plugin

Multi-size icon generator for the Infomaniak Design System. Given a 24×24px
icon (Component, ComponentSet, or a plain Frame/Group such as an icon inserted
by the Lucide plugin), the plugin generates, next to the source (which is never
modified):

- a **designer version**: an `esds/icon/<name>` ComponentSet with scaled
  variants (16, 20, 24, 32, 40 px), vectorized glyphs, and `size` and `filled`
  variant properties — an Outline row and/or a Filled row;
- a **dev version**: single 24px components `esds/icon/<name>` and
  `esds/icon/<name>-filled` with live (editable) strokes.

Filled versions come from the source's Filled variant when it has one;
otherwise they are derived automatically from the outline (closed shapes become
solid, inner details are knocked out).

> This plugin is used locally ("development plugin"): it is imported from this
> repository, not distributed through the Figma Community.

## Install (designers)

1. Open the
   [GitHub Releases page](https://github.com/Infomaniak/design-system/releases?q=figma-plugin-icons):
   every merge to `develop` automatically publishes a new build of the plugin,
   so the newest release is always up to date.
2. Download the `esds-icons.zip` asset from the newest release (builds from
   `develop` are marked **Pre-release**; stable releases are published from
   `main`).
3. Unzip it.
4. In Figma Desktop: **Plugins → Development → Import plugin from manifest…**
5. Select the unzipped `esds-icons/manifest.json`.

The plugin then appears under **Plugins → Development → ESDS icons**.

To update, download the latest zip, unzip over the previous folder and reload
the plugin in Figma (**Plugins → Development → ESDS icons → Reload**).

> Pre-releases with a `-dev.` suffix can also appear while a pull request is
> open — they are published on demand (label `dev`) for testing before merge.

A step-by-step guide is available in the
[Storybook documentation](https://infomaniak.github.io/design-system/storybook/main/?path=/docs/designers-guide-figma-plugins--docs).

## Develop (engineers)

- `yarn dev:figma-plugin-icons` runs the build in watch mode; Figma reloads the
  plugin on each rebuild.
- `yarn build:figma-plugin-icons --debug` (or `yarn dev:figma-plugin-icons` +
  editing the script flags) enables verbose logging and the on-screen debug
  console. Debug logging is stripped from regular builds.
- `packages/figma/figma-plugin-icons/manifest.json` contains a placeholder `id`;
  Figma assigns a real one on first import. Do not publish the plugin to the
  Figma Community.

### Publishing

The plugin is published automatically as a GitHub Release by the CI publish
job (`yarn ci:publish`) when it lands on `develop` (prereleases tagged
`@infomaniak-design-system/figma-plugin-icons@<version>-rc.<timestamp>`) or
`main` (stable releases tagged
`@infomaniak-design-system/figma-plugin-icons@<version>`).

The release asset is a zip (`esds-icons.zip`) containing `manifest.json`, the
built plugin and `LUCIDE-LICENSE.txt`, ready to be imported in Figma.

Stable versions are managed with changesets, like every publishable package:
add a changeset to your pull request (`yarn changeset`, bumping
`@infomaniak-design-system/figma-plugin-icons`). The release PR (`develop` →
`main`) then runs `yarn changeset:version`, which bumps `package.json` and
generates the `CHANGELOG.md` entry. Re-publishing an existing version is
skipped (`skipIfExists`), preventing accidental overwrites. Prereleases from
`develop` are timestamped and always unique — no changeset needed for them.

### Structure

```
packages/figma/figma-plugin-icons/
├── manifest.json    # Figma plugin manifest (points to dist/)
├── LUCIDE-LICENSE.txt  # License of the bundled Lucide metadata (shipped in the zip)
├── src/             # Sandbox code (bundled to dist/code.js)
│   ├── code.ts      # Entry point: message router
│   ├── tokens.ts    # Icon sizes, stroke weights, colors (single source)
│   ├── messages.ts  # Typed UI ⇄ sandbox protocol + parsers
│   ├── validation.ts
│   ├── variants.ts
│   ├── generation.ts          # Designer ComponentSet + orchestration
│   ├── generation-options.ts  # Designer/dev Outline/Filled switches (persisted)
│   ├── auto-filled.ts         # Filled glyph derived from the outline
│   ├── dev-icons.ts           # 24px dev components with live strokes
│   ├── shapes.ts              # Figma layer helpers (booleans, outlines...)
│   ├── path-geometry.ts       # Pure SVG path helpers
│   ├── naming.ts              # esds/icon/<name> naming convention
│   ├── tag-format.ts          # Description format (#tags, @filled)
│   ├── tags.ts                # Tag suggestions (synonyms + Lucide metadata)
│   ├── lucide-data.ts         # Packed Lucide tags and categories (snapshot, see "Lucide data")
│   ├── stroke-config.ts
│   └── stroke-variables.ts
├── ui/              # Plugin iframe (bundled + inlined into dist/ui.html)
│   ├── ui.html
│   └── ui.ts
├── scripts/         # Build + publish scripts
│   └── scripts/
│       ├── build-figma-plugin/   # esbuild bundling to dist/
│       └── publish-figma-plugin-icons/  # GitHub Release publishing (CI)
└── dist/            # Build output (gitignored)
```

### Lucide data

`src/lucide-data.ts` bundles a packed snapshot of the
[Lucide](https://lucide.dev) icon metadata (tags and categories) used to
suggest icon tags. It is decoded at runtime by `unpackIndex()` in `tags.ts`:
per group, a `|`-separated vocabulary followed by an `icon:idx,idx;...` index
of base-36 word indexes.

The snapshot was produced from the `tags.json` of the `lucide-static` npm
package (tags) and the `icons/*.json` of the
[lucide repository](https://github.com/lucide-icons/lucide) (categories, with
`$extends:` references resolved to the base icon's metadata). Tags are
normalized to lowercase kebab-case and deduplicated; tags reduced to a single
letter or to symbols only (e.g. `+`, `/`) are dropped.

The generator is not part of this repository: the file is a manual snapshot of
one upstream state. Refreshing it when Lucide evolves is a manual operation,
and the output must stay compatible with `unpackIndex()`.

## Usage

1. Select a 24×24px icon containing strokes: Component, ComponentSet, Frame or
   Group (multi-select supported).
2. **Analyser la sélection** validates the selection and suggests, for each
   icon, a name following the convention `object-aspect-direction-element`
   (e.g. `eye-off` → `eye-slash`) and 10 to 12 tags. Both are editable; the
   tags are written to the description (`#a #b`, prefixed with `@filled` on
   Filled versions).
3. Choose the versions to generate: **Version designer** (Outline / Filled) and
   **Version dev** (Outline / Filled). The choice is remembered per user.
4. **Générer les icônes** creates the versions next to the source and selects them.

In the designer ComponentSet the Outline row is generated first, so Figma uses
`filled=false` as the default value.

### Settings

Stroke weights per size (16/20/24/32/40) are configurable in **Paramètres** and
persisted per user via `figma.clientStorage`. **Utiliser les variables** detects
stroke variables (names containing `stroke` + a known size) from the enabled
team libraries and adopts their values.
