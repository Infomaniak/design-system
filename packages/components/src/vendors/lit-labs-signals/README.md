# Vendored: `@lit-labs/signals` (0.3.0)

Verbatim copy of the npm package [`@lit-labs/signals@0.3.0`](https://www.npmjs.com/package/@lit-labs/signals)
(BSD-3-Clause, © Google LLC — see `LICENSE`), vendored into the design system because it **cannot be
used as a dependency** until upstream fixes a memory leak. Do **not** add it back to
`package.json` dependencies.

## Why vendored instead of patched

`@lit-labs/signals@0.3.0` has a memory leak ([lit/lit#5364](https://github.com/lit/lit/issues/5364)):
the `FinalizationRegistry` cell created in `SignalWatcher` (target: element, held value: watcher)
combined with the internal `elementForWatcher` `WeakMap` (key: watcher, value: element) forms an
uncollectable cycle that permanently retains **every** `SignalWatcher` host element after it is
removed from the DOM (reproduced at scale: 100 % of mounted instances leaked, +267 % heap growth).

The fix requires patching the library itself. Publishing a `patch:` dependency spec is not an option:

- `patch:` is a Yarn Berry protocol — npm cannot parse it and pnpm ≥ 11.28.5 / 12.10.0 hard-fails
  installs with `ERR_PNPM_UNSUPPORTED_PROTOCOL` ([pnpm/pnpm#16590](https://github.com/pnpm/pnpm/issues/16590)),
  which is exactly what made `@infomaniak-design-system/components@0.8.1` uninstallable.
- A patch applied to `node_modules` makes release builds depend on install state — the patch can
  silently miss the shipped bundle.

Vendoring makes the fix part of the source tree: it ships in every build, is reviewable, and the
published package needs **no** `@lit-labs/signals` dependency at all (types are vendored too, so
consumer type-checking is self-contained).

## What was changed vs upstream

One file only — `lib/signal-watcher.js` — patched with
`// PATCH (Infomaniak design-system)` hunks:

1. `elementFinalizationRegistry.register(this, watcher)` →
   `elementFinalizationRegistry.register(this, watcher, this)` — pass an unregister token.
2. On clean teardown (`_$Sv`/`_$Sp` path, when the element stays disconnected):
   `elementFinalizationRegistry.unregister(this)` — drop the registry cell, breaking the cycle.

Everything else (index, watch, html-tag, types, source maps, LICENSE) is byte-for-byte upstream 0.3.0.

## Rules

- **Never reformat or hand-edit** these files (prettier and eslint ignore this directory). The only
  legitimate diff is re-applying/adjusting the leak patch described above.
- All source imports must point **here** (`.../vendors/lit-labs-signals/index.js`), never at
  `@lit-labs/signals` — `grep -r "@lit-labs/signals" packages/components/src --include='*.ts'`
  must return nothing outside this README.
- The build script (`build-components.script.ts`) fails the build if the emitted artifact loses the
  patch, and `yarn test:signal-watcher-leak` fails if the vendored module leaks again.

## Upgrade / removal procedure

1. Watch [lit/lit#5364](https://github.com/lit/lit/issues/5364). Once an `@lit-labs/signals` release
   fixes the leak, **delete this directory**, re-add `@lit-labs/signals@^<fixed>` to dependencies,
   and point the imports back at the package.
2. If a new 0.3.x patch release is ever needed for another reason: replace the files with the new
   upstream bytes, re-apply the two hunks above (adapted), and update the version in this README.
3. After any change here, run `yarn workspace @infomaniak-design-system/components run test:signal-watcher-leak` —
   it must collect 100 % of mounted elements (and fail against the unpatched upstream tarball, which
   is how you prove the test still bites).
