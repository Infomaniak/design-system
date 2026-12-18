---
'@infomaniak-design-system/tokens': patch
---

New timing tokens to compose transitions:

- Primitives: `delay.0`, `duration.150` and `timing-function.{linear, ease, ease-in, ease-out, ease-in-out}`.
- Semantic: `delay.none`, `duration.fast` and `transition.fast`, referencing the primitives above.

Each platform consumes them natively:

- Web: `--esds-transition-fast` resolves to a ready-to-use CSS `transition` shorthand.
- Android: durations map to `kotlin.time.Duration`, easing functions to `CubicBezierEasing`, and the `transition` composite to the `Transition` model; the generated `TransitionTokens` class now implements a generated `TransitionScheme` interface exposing each transition as a `FiniteAnimationSpec`.
- Figma: the `transition` composite now exports its real easing function (previously hardcoded to `linear`) and easing functions are exported as string variables.
- iOS/Swift: the new tokens are excluded from the Swift output until supported.
