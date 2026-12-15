# Designers Guide/Components/Creating component for native kits

> Use this guide only when no native component covers the need, even with its properties or slots. Before you start, go...

Use this guide only when no native component covers the need, even with its properties or slots. Before you start, go through the steps in **Before you start: share the need** below.

> 👑 **Golden rule**: don't do anything now that will have to be undone later. The component must be able to join its kit as is when it's integrated, without being taken apart.

## Before you start: share the need 🗣️

Before creating a custom or semi-custom component, go through these steps:

1. **Explain the need** to the DS team: what problem you're solving, and whether it's a **DS need** (useful across products) or a **product need** (specific to one product).
2. **Is it blocking?**
   - **Yes**: the DS team steps in and tells you what to do (use a native component, adapt an existing one, or create a custom one).
   - **No**: you can move forward on your own by following this guide.

## Which tokens for which component?

- 🍎 **iOS/iPadOS component**
  - Colors:
    [Token Core](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2-260&t=U8dJUATnrl0en4i0-11)
  - Text styles:
    [iOS/iPadOS kit](https://www.figma.com/design/OFCRdaeYW6GWhyq3ocHSOc/Edelweiss---iOS---iPadOS-Kit?m=auto&t=6Praqzvd4yFcNUmT-6)
- 🤖 **Material component**
  - Colors and text styles:
    [Material kit](https://www.figma.com/design/r4D2DKWIyzVoigyiTh16Hh/Edelweiss---Material-Kit?m=auto&t=6Praqzvd4yFcNUmT-6)
- ⬛️ **Shadcn component**
  - Colors and text styles:
    [Token Core](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2-260&t=U8dJUATnrl0en4i0-11)

## 1. Design in context 🎨

1. Start with a simple frame in auto layout.
2. Place it in a real screen filled with real content. At this stage, it's not a component yet. The goal is to find the right shape first. Componentizing too early locks in things that will still change several times.
3. Once the component concept is set, validate it with the DS team and the dev teams to make sure it's feasible.
4. Once it's validated, convert it into a component, add all states and/or variants, then move on to step 2.

<img
  src={CustomComponentDesignInContext}
  alt="A calendar event designed in a real screen: ready for the DS team to approve vs one that shouldn't be a component at this stage"
/>

## 2. Name your component 🏷️

- Use **kebab-case** for the component name (e.g. `calendar-event`, `event-card`).
- For an iOS/iPadOS 🍎 or Android 🤖 component, follow the **native naming** of the platform kit instead, so the component reads like the native ones next to it.
- For an internal subcomponent that must not be published, prefix its name with `.` or `_`: Figma won't publish it to the library.
  - Use the same prefix as the native kit the component belongs to.
  - If there's no native convention to follow (e.g. Token Core), use `.` (e.g. `.month-cell`).

## 3. Assemble native components 🧱

When native components cover part of the design, assemble them in a custom container and draw only what's genuinely missing.

- Native parts stay native: use **linked instances** of the official kit, never detached or overridden beyond their own properties, so that a kit update reaches the component without anyone touching it.
- Expose the properties of nested native instances instead of recreating them on the container.
- Don't recreate native states as variants of the container: a disabled Button is handled by the Button itself.
- Native instances keep their native name (Button, Toggle…).
- Each native part must have a code equivalent.

<img
  src={CustomComponentExposeDontDuplicate}
  alt="A snackbar component exposing its nested native Button instance vs one recreating the Button states as variants"
/>

## 4. Test the edge cases 😥

- Very long text
- Empty content
- Variable widths
- Native states inside each container state
- Liquid Glass background for iOS/iPadOS 🍎

<img
  src={CustomComponentEdgeCases}
  alt="An event component with a very long title wrapping onto two lines instead of overlapping the trailing icons"
/>

## 5. Extract only when needed 🧩

- Create a subcomponent only if it has its own states or is reused elsewhere. Otherwise, keep a simple frame.
- For an internal subcomponent, prefix its name with `.` or `_` following the naming rules from step 2: Figma won't publish it to the library.

<img
  src={CustomComponentSubcomponents}
  alt="An internal month-cell subcomponent reused as labels inside a calendar component"
/>

## 6. Ready-to-use component checklist ✅

### Tokens

- The tokens from its respective kit are applied
- The right tokens are used (e.g. no `background` token on text)
- No hard-coded values left (color, spacing, radius)
- Text styles are applied, not local sizes and weights
- The component is checked in light and dark mode
- Icons come from Iconography, with no imported or flattened icons

### Properties

- Default values are usable as is (default state, realistic text)
- Properties are properly named, in English
- Native kit naming is used whenever possible (e.g. symbol, leading, trailing…)
- Showing or hiding an element uses a boolean, not a variant
- Instance swaps offer preferred values (e.g. the relevant Iconography icons)
- Properties of nested instances are exposed when needed
- No unused or invalid properties left behind

### Native instances

- Native parts are linked instances from the official kit library
- No detached instances, no overrides beyond their own properties
- Native layers keep their native name (Button, Toggle…)

### Structure

- Auto layout is applied
- Layers are named (no "Frame 427"), with no hidden layers or leftover groups
- The component resizes correctly (hug and fill tested, min/max width if needed)
- Long-text behavior is defined (wrapping or truncation)
- Slots are used wisely (e.g. avoid multiple variants just to change how many times an element appears)
- The component is named in kebab-case, or follows the native kit naming (see step 2)
- Internal subcomponents are prefixed with `.` or `_`, following the native kit convention (`.` by default)

## 7. Integration into the kit by the DS team 🌼

- All states required by the kit are present
- A usage doc explains why this component exists instead of a native equivalent
