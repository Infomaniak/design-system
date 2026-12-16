---
'@infomaniak-design-system/components': patch
---

Fix the installation of the published package under every package manager. The 0.8.1 release declared a Yarn-only `patch:` dependency protocol: npm could not parse it and pnpm (>= 11.28.5 / 12.10.0) failed the install outright with `ERR_PNPM_UNSUPPORTED_PROTOCOL`, and even Yarn could not resolve it because the referenced patch folder was missing from the tarball. If you pinned 0.8.1, upgrade directly to 0.8.2.

The `@lit-labs/signals` memory-leak fix is now vendored inside the package instead of being applied through a dependency patch, so it ships in every build with no reliance on the (still leaky) upstream package, and the published manifest no longer declares `@lit-labs/signals` at all — consumer type-checking is fully self-contained. The fix behavior is now guarded by a garbage-collection regression test and verified in the release pipeline, which installs the packed artifact with npm, yarn and pnpm and imports it before publishing.
