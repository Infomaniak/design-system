---
'@infomaniak-design-system/components': patch
---

Fixed a memory leak where components relying on `SignalWatcher` (including `esds-avatar` and `esds-icon`) were never garbage collected after being removed from the DOM: every mounted instance was permanently retained along with its whole DOM tree, causing unbounded memory growth in views that remount components (wizards, tab switching, pagination, virtualized lists).

The leak came from a `FinalizationRegistry` ↔ `WeakMap` retention cycle inside `@lit-labs/signals`; the dependency is now patched to release its cleanup cell when a component disconnects (reported upstream as [lit/lit#5364](https://github.com/lit/lit/issues/5364)).
