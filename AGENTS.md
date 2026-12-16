# AGENTS.md — Infomaniak Design System

> **Context brain for AI agents working in this codebase.**

---

## 1. Project Summary

Infomaniak's Design System featuring design tokens based on DTCG standards and comprehensive documentation via Storybook.

**High-Level Tech Stack:**

- **Language:** TypeScript v5 (ESNext, NodeNext modules)
- **Package Manager:** Yarn v4 (workspaces enabled)
- **Build Tools:** Vite (Rolldown fork), Node.js scripts
- **Testing:** Vitest v4 with Istanbul coverage, Playwright for visual regression and E2E tests
- **Documentation:** Storybook v10
- **UI Framework:** React v19
- **Styling:** Tailwind CSS v4
- **Node Version:** v24 (use `nvm use`)

---

## 2. Context Map

```
design-system/
├── apps/
│   └── docs/                    # Storybook documentation app
│       ├── src/
│       │   ├── components/      # React docs components (DocsLink, DocsMarkdown, …)
│       │   ├── stories/         # Storybook stories + token docs (MDX, raw .md assets)
│       │   └── styles/          # Docs stylesheets
│       ├── playground/          # Playground source (standalone code editor page, built to public/playground/)
│       ├── public/playground/   # Playground build output (gitignored, ships with the Storybook deploy)
│       ├── .storybook/          # Storybook configuration (preview.tsx = entry)
│       ├── vite.playground.config.ts  # Playground build (base './', sandbox URL + envs baked)
│       └── dist/                # Built docs output
├── packages/
│   ├── tokens/                  # Design tokens library (DTCG format + documented exceptions, see `packages/tokens/README.md`)
│   │   ├── tokens/              # Token definitions (t1-primitive, t2-semantic, t3-component)
│   │   ├── scripts/             # Token build/validation scripts
│   │   ├── demo/                # Live demo app for tokens
│   │   └── dist/                # Output: CSS, JSON, Markdown
│   ├── assets/images/svg/       # SVG assets (icons, illustrations) — private package
│   │   ├── assets/svg/          # Committed SVGs + figma/outlines/ (feed SF Symbols)
│   │   └── scripts/
│   │       ├── scripts/         # import-svgs, build/publish-sf-symbols, build/publish-android-icons, build-legacy-svgs
│   │       └── shared/          # sf-symbols/ (template engine, xcassets builder), android-icons/ (SVGO + Valkyrie → Compose ImageVectors, needs Java 21), svg/ helpers
│   ├── figma/                   # Figma plugins (packages/figma/<full-plugin-name>/, each with its own tsconfig)
│   │   └── figma-plugin-icons/  # "ESDS icons" Figma plugin (multi-size icon generator) — private package, released as GitHub Release asset
│   │   ├── src/                 # Sandbox code (TS, bundled to dist/code.js)
│   │   ├── ui/                  # Plugin iframe (TS + HTML template, inlined into dist/ui.html)
│   │   ├── manifest.json        # Points to dist/ (built locally, imported as dev plugin)
│   │   └── dist/                # Build output (gitignored)
│   └── components/              # Web components library
│       ├── src/                 # Component source + stories (public-api.ts and custom-attributes-jsx.generated.ts are gitignored, generated)
│       │   └── vendors/         # Vendored upstream packages, verbatim bytes + patches (see the README inside — lit-labs-signals)
│       ├── cem/                 # Custom elements manifest plugins (custom-attribute sources scanner, IDE contributions)
│       ├── tooling/             # Source generators (public-api, custom-attributes JSX typings) + ensure-generated-sources guard
│       ├── scripts/scripts/     # build-components, publish-components, test-signal-watcher-leak (GC-based, needs --expose-gc)
│       └── tests/visual-regression/      # Playwright visual regression suite
│           ├── visual-regression.spec.ts # Orchestrator (loops manifest, diffs per story)
│           └── helpers.ts                # URL builder, manifest fetcher, story filter
├── scripts/
│   ├── ci/                      # CI/CD automation scripts
│   │   ├── storybook-pr/        # PR Storybook build decision + comment
│   │   ├── storybook-pages/     # Storybook pages deploy context + normalization
│   │   ├── visual-regression/   # Visual regression PR comment automation
│   │   ├── publish/             # Branch-based npm publish orchestrator
│   │   └── on-figma-event/      # Figma webhook handlers
│   └── helpers/                 # Shared utility functions
├── docs/                        # Project documentation
│   ├── figma/                   # Figma integration docs
│   └── plans/                   # Implementation plans and execution docs
├── .github/                     # GitHub workflows + shared composite actions
│   ├── workflows/               # CI workflows (Storybook build/deploy, publish, VRT, …)
│   └── actions/
│       └── build-deploy-storybook/  # Shared Storybook build + gh-pages deploy pipeline (race-safe retry)
├── .agents/skills/              # Agent skills
│   ├── add-tokens/              # SKILL.md — add/codify design tokens (DTCG + changeset + PR)
│   ├── compare-figma-tokens/    # SKILL.md + scripts — read-only Figma ↔ repo token audit & drift report
│   ├── convert-figma-tokens/    # SKILL.md — sync a TokensBrücke export into the repo DTCG files
│   ├── draft-release-announcement/  # SKILL.md — draft the release announcement message
│   └── generate-changeset/      # SKILL.md — analyzes diff, writes changeset file
├── vitest.config.ts             # Vitest configuration (root)
├── vitest.global-setup.ts       # Vitest global setup: regenerates the components sources when missing
└── index.js                     # Root entry point
```

---

## 3. Local Norms

### Command Patterns

| Task                          | Command                                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| Install deps                  | `yarn install`                                                                                     |
| Dev server (docs)             | `cd apps/docs && yarn dev`                                                                         |
| Dev server (Storybook)        | `cd apps/docs && yarn storybook`                                                                   |
| Build all packages            | `yarn build`                                                                                       |
| Regenerate components sources | `cd packages/components && yarn generate:sources` (auto: install, build, tests, check)             |
| Build tokens only             | `yarn build:tokens` (validates the tokens as part of the build)                                    |
| Build SF Symbols (iOS)        | `yarn build:sf-symbols`                                                                            |
| Build Android icons           | `yarn build:android-icons`                                                                         |
| Build Figma plugin (icons)    | `yarn build:figma-plugin-icons`                                                                    |
| Dev Figma plugin (watch)      | `yarn dev:figma-plugin-icons`                                                                      |
| Run tests                     | `yarn test`                                                                                        |
| Test coverage                 | `yarn test:coverage`                                                                               |
| Test memory leak (signals)    | `cd packages/components && yarn test:signal-watcher-leak` (build first for the esds-icon scenario) |
| Visual regression tests       | `yarn test:vrt`                                                                                    |
| Format code                   | `yarn format`                                                                                      |
| PR validation                 | `yarn ci:on-pull-request`                                                                          |
| CI publish (manual)           | `GITHUB_REF_NAME=develop yarn ci:publish`                                                          |
| CI visual regression comment  | `yarn ci:visual-regression --mode=comment`                                                         |
| Create changeset              | `yarn changeset`                                                                                   |
| Version + changelog (manual)  | `yarn changeset:version`                                                                           |

### Code Style

- **Formatter:** Prettier with single quotes, 100 char width
- **Imports:** Use `prettier-plugin-organize-imports' (auto-organized)
- **Naming conventions:**
  - Functions: `camelCase`
  - Types/Interfaces: `PascalCase`
  - Files: `kebab-case.ts`
  - Test files: `*.test.ts`
  - Token files: `*.tokens.json`
- **TypeScript:**
  - Strict mode enabled
  - No unused locals/parameters
  - `NodeNext` module resolution
  - Import with `.ts` extensions
  - Prefer `function` declarations over `const` + arrow functions for named functions (arrow lambdas stay fine for callbacks)

### Testing

- **Framework:** Vitest v4.0.18
- **Coverage:** Istanbul provider, **100% threshold required**
- **Test location:** Co-located with source files (`*.test.ts`) or in `tests/` subdirs
- **Key files:** `vitest.config.ts` (root), excludes Storybook tests for now

### Workspace Structure

- Monorepo with 7 workspaces:
  1. `@infomaniak-design-system/tokens`
  2. `@infomaniak-design-system/tokens/demo`
  3. `@infomaniak-design-system/components`
  4. `@infomaniak-design-system/svg-assets`
  5. `@infomaniak-design-system/fonts`
  6. `@infomaniak-design-system/figma-plugin-icons`
  7. `@infomaniak-design-system/docs`

### DTCG Token Structure

Tokens follow Design Tokens Community Group format (v3 tiers):

- **t1-primitive/**: Base values (colors, spacing, etc.)
- **t2-semantic/**: Contextual meanings (bg-primary)
- **t3-component/**: Component-specific tokens

### Vendored Dependencies (packages/components/src/vendors)

- Some upstream packages are **vendored** (verbatim copies with a patch applied) instead of being
  declared as dependencies — currently `@lit-labs/signals` (memory-leak fix, upstream
  [lit/lit#5364](https://github.com/lit/lit/issues/5364)). See the README inside the vendor
  directory for the rationale, the patch, and the upgrade/removal procedure.
- **Never** reformat, lint, or hand-edit vendored files (prettier and eslint ignore them). The only
  legitimate diff is re-applying/adjusting the documented patch.
- Source imports must point at the vendored module (`.../vendors/lit-labs-signals/index.js`), never
  at the npm package name; the build fails if the published manifest re-declares the dependency or
  if the artifact loses the patch (`verifyBuiltArtifact` in `build-components.script.ts`).
- `yarn workspace @infomaniak-design-system/components run test:signal-watcher-leak` mounts 500
  elements and asserts they are all garbage-collected after disconnection; it runs against the
  vendored source and (after a build) the emitted artifact. Point it at an unpatched
  `@lit-labs/signals` tarball with `--target` to prove it still detects the leak.
- The release pipeline smoke-tests every publishable package: `npm pack` the built dist, install the
  tarball in a clean project with **npm, yarn and pnpm**, import it and assert the components
  register (`scripts/ci/publish/src/publish-smoke/`). Never ship a manifest using a protocol
  (`patch:`, `link:`, …) that another package manager cannot resolve.

### Component Documentation (CEM)

All web components in `packages/components` must be documented with JSDoc annotations consumed by `@custom-elements-manifest/analyzer`:

| Annotation                  | Usage                                               | Example                                            |
| --------------------------- | --------------------------------------------------- | -------------------------------------------------- |
| `@summary`                  | Short class-level description                       | `/** @summary Icon component */`                   |
| `@element`                  | (Optional) Tag name if not using `@customElement`   | `/** @element esds-icon */`                        |
| `@attr` / `@attribute`      | Document reflected attributes                       | On properties with `@property({ reflect: true })`  |
| `@default`                  | Default value when not obvious from the initializer | `/** @default 'svg' */`                            |
| `@internal`                 | Exclude member from public CEM                      | On private fields / methods                        |
| `@fires` / `@event`         | Custom events dispatched                            | `/** @fires loaded - Fired when icon renders */`   |
| `@slot`                     | Named/default slots usage                           | `/** @slot - Default slot */`                      |
| `@csspart`                  | Shadow DOM parts                                    | `/** @csspart icon - The icon element */`          |
| `@cssprop` / `@cssproperty` | CSS custom properties exposed                       | `/** @cssprop --icon-size - Controls icon size */` |

The CEM is auto-generated during `yarn build` and verified in CI via `git diff --exit-code`. Public consumers (IDEs, Storybook) only see non-`@internal` members.

### PR Requirements

- Branch naming: `feat/`, `fix/`, `docs/` prefixes
- Commits: Conventional Commits format
- PR lifecycle: keep the PR in `Draft` while work is in progress (back to `Draft` whenever a new change is requested) and mark it `Ready` for review only once done — see `CONTRIBUTING.md`
- Coverage: 100% code coverage required
- Formatting: Run `yarn format` before requesting review
- Do NOT squash commits on merge (preserve history)

### Learned Preferences

#### Storybook Conventions

- **Format:** Use CSF Next (Component Story Format Next) for all stories
  - CSF Next uses the `render` function in the default export (meta)
  - No named exports for stories - single story per file
  - Use `satisfies Meta` for type safety

  ```typescript
  import type { Meta } from '@storybook/react';

  export default {
    title: 'Path/To/Story',
    // ... config,
    render: () => {
      /* story render */
    },
  } satisfies Meta;
  ```

#### Visual Regression Tagging

Add `'vr-test'` to a story's `tags` array to include it in visual regression tests. The suite diffs the PR's deployed Storybook against `develop`. Stories not present on `develop` are skipped (new components). The job is advisory (non-blocking).

```typescript
const meta = {
  tags: ['autodocs', 'vr-test'],
} satisfies Meta;
```

#### Changesets

- **Purpose:** Collect structured change descriptions, automate version bumps, and generate `CHANGELOG.md` files. Changesets do **not** handle publishing — `ci:publish` remains the publish mechanism.
- **Config:** `.changeset/config.json` with `baseBranch: "develop"`, `access: "public"`, ignores non-publishable packages.
- **Versioning:** Automated via `.github/workflows/publish.yml`.
- **Only packages with a `publish` script are versioned:** `@infomaniak-design-system/tokens` and `@infomaniak-design-system/components` (published to npm), plus `@infomaniak-design-system/fonts`, `@infomaniak-design-system/figma-plugin-icons` (published as GitHub Release assets — no npm), and `@infomaniak-design-system/svg-assets` (published directly on a server). Changesets are required for all of these packages, except `@infomaniak-design-system/svg-assets` (automatically bumped). PRs touching only docs/apps/scripts don't need a changeset.
- **Creating a changeset:** Use the `generate-changeset` skill (`.agents/skills/generate-changeset/SKILL.md`) — it runs `git diff develop...HEAD`, determines the semver bump, identifies affected packages, and writes a formatted `.changeset/*.md` file. Prefer this over the manual `yarn changeset` flow.

---

## 4. Self-correction

> This section is for you, the future agent.

1. **Stale Map:** If you encounter a file or folder not listed in the "Context Map", update the map in this file.
2. **New Norms:** If the user corrects you (e.g., "Don't use X, use Y"), add that rule to the "Local norms" section immediately so you don't make the mistake again.
3. **Refinement:** If you find this file is too verbose, prune it. Keep it high-signal.
