# Components/Button

> Import and register the custom attribute `esds-button`:

- [Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=1473-1429&t=ZWopR2KZ2XXD2MTX-0)

## Usage

Import and register the custom attribute `esds-button`:

```ts
import { EsdsButtonAttr } from '@infomaniak-design-system/components';

EsdsButtonAttr.define();
```

```html
<button
  esds-button
  type="button"
>
  Button
</button>
```

```html
<a
  esds-button
  href="#"
>
  Button link
</a>
```

Use `<button>` for an action (submit a form, toggle, in-page script) and `<a href>` for navigation: the styled anchor keeps its native link semantics — announced as a link, activated with Enter, openable in a new tab.

> [!WARNING]
> A `<button>` without an explicit `type` attribute defaults to `type="submit"`, see [The `type` attribute](#the-type-attribute) below.

## Description

Adding the custom attribute `esds-button` to a `<button>` or `<a>` element, applies the `esds-button` styles to this element.

### The `type` attribute

Per the HTML spec, the default value of the `type` attribute on a `<button>` element is `submit`, not `button` (see [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button#type)).

Inside a `<form>`, a `type="submit"` button submits the form when activated. When not intended, this breaks the experience: the browser navigates away or reloads the page and unsaved state is lost.

Always set the type explicitly:

```html
<!-- Action handled in JavaScript -->
<button
  esds-button
  type="button"
>
  Add
</button>

<!-- Intentional form submission -->
<form>
  <button
    esds-button
    type="submit"
  >
    Save
  </button>
</form>
```

### Styles

#### Types

List of all available button types:

- `primary` (default): for a primary button
- `primary-destructive`: for a destructive button
- `secondary`: for a secondary button
- `secondary-destructive`: for a secondary destructive button
- `ghost-primary`: for a ghost button
- `ghost-secondary`: for a ghost secondary button
- `ghost-destructive`: for a ghost destructive button

##### Import

To import all button types:

```css
@import '@infomaniak-design-system/tokens/css/modifiers/button-type/all.attr.css';
```

Or individually:

```css
@import '@infomaniak-design-system/tokens/css/modifiers/button-type/[type].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/button-type/primary.attr.css'; */
```

##### Apply

Add the attribute `data-esds-button-type="[type]"` to apply a button type:

```html
<button
  esds-button
  type="button"
  data-esds-button-type="primary"
>
  Button
</button>
```

#### Sizes

List of all available button sizes:

- `small`: for a small button
- `medium` (default): for a medium button
- `large`: for a large button

##### Import

To import all button sizes:

```css
@import '@infomaniak-design-system/tokens/css/modifiers/button-size/all.attr.css';
```

Or individually:

```css
@import '@infomaniak-design-system/tokens/css/modifiers/button-size/[size].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/button-size/small.attr.css'; */
```

##### Apply

Add the attribute `data-esds-button-size="[size]"` to apply a button size:

```html
<button
  esds-button
  type="button"
  data-esds-button-size="medium"
>
  Button
</button>
```

Both `data-esds-button-type` and `data-esds-button-size` can be combined:

```html
<button
  esds-button
  type="button"
  data-esds-button-type="primary"
  data-esds-button-size="medium"
>
  Button
</button>
```

## Accessibility

The custom attribute never overrides the element's native semantics: no `role` is ever set, and an author-defined accessible name is always preserved.

### Links styled as buttons

An `<a esds-button href>` keeps its implicit `link` role:

- announced as a **link**, not a button — it stays in links navigation (screen-reader links list, VoiceOver rotor);
- activated with **Enter**, as natively; **Space** is left untouched and scrolls the page;
- cmd/middle-click, "open in a new tab" and "copy link address" keep working.

If a control should be announced as a button, use `<button esds-button>` — including for scripted triggers. Do not use an `<a>` without `href`: it has no implicit role, and the attribute will not compensate for it.

### Disabled and loading links

`disabled` and `loading` are not valid HTML attributes on `<a>`: the custom attribute mirrors them to `aria-disabled`/`aria-busy`, removes the link from the tab order (`tabindex="-1"`) and makes it inert while pressed. The spinner is a CSS pseudo-element that is not exposed to assistive technologies.

Note: [ARIA in HTML](https://www.w3.org/TR/html-aria/) marks `aria-disabled` on an `a[href]` as _not recommended_ (its endorsed pattern removes `href` and sets an explicit `role="link"`). The pragmatic pattern above is kept — same as Bootstrap's disabled links — and should only be revisited if it causes a real-world issue.

### Icon-only buttons

An icon-only button (e.g. a `square` button with only an `esds-icon` inside) has no discernible text: `esds-icon` renders a decorative SVG that contributes no accessible name. Give it one, in order of preference:

1. **Visible text content** — the best option, but not applicable to truly icon-only buttons.
2. **Visually-hidden text** inside the button (see [MDN: icon buttons](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/button_role#icon_buttons)) — the name lives next to the icon and survives machine translation.
3. **An author-defined `aria-label`** on the button — pragmatic and fully supported by assistive technologies.

## Demo

## API

### Attributes

| Name | Type | Default | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| disabled | boolean | — | No | Disables the button |
| loading | boolean | — | No | Displays a loading state on the button |
| square | boolean | — | No | Removes the padding and forces a square icon-only button |
| data-esds-button-type | 'primary' \| 'primary-destructive' \| 'secondary' \| 'secondary-destructive' \| 'ghost-primary' \| 'ghost-secondary' \| 'ghost-destructive' | — | No | Applies a button type (`primary`, `secondary`, `ghost-*`, …) |
| data-esds-button-size | 'small' \| 'medium' \| 'large' | — | No | Applies a button size (`small`, `medium`, `large`) |

## Examples

### Button

```html
<button
      esds-button
      type="button"
      data-esds-button-type="primary"
      data-esds-button-size="medium"
    >
      <esds-icon name="esds:plus"></esds-icon>
      Text content
      <kbd esds-kbd="">⌘</kbd>
    </button>
```

### Link

```html
<a
      esds-button
      href="https://infomaniak.com"
      target="_blank"
    >
      <esds-icon name="esds:plus"></esds-icon>
      Link content
    </a>
```

### Text Only

```html
<button
      esds-button
      type="button"
    >
      Text content
    </button>
```

### Types

```html
<button esds-button></button>
```

### Sizes

```html
<button esds-button></button>
```

### Author Aria Label

```html
<div class="buttons-container">
      <a
        esds-button
        href="#"
        aria-label="open link"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </a>
      <button
        esds-button
        type="button"
        aria-label="open button"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </button>
    </div>
```
