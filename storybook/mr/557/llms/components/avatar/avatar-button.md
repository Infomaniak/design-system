# Components/Avatar/Avatar Button

> [Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2854-2&p=f&t=utLUqVyj1as...

[Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2854-2&p=f&t=utLUqVyj1askiodz-0)

## Usage

Import and register the custom attribute `esds-avatar-button`:

```ts
import { EsdsAvatarButtonAttr } from '@infomaniak-design-system/components';

EsdsAvatarButtonAttr.define();
```

```html
<button
  esds-avatar-button
  type="button"
  data-esds-avatar-size="large"
>
  <esds-avatar
    shape="square"
    initials="AB"
  ></esds-avatar>
</button>
```

> [!NOTE]
> The `data-esds-avatar-size` **MUST** be placed on the `button` instead of the `avatar`.

## Description

A wrapper to create a _button_ around an avatar.

It inherits the same behavior and properties as the [esds-button](../button.md).

## Demo

## API

### Attributes

| Name | Type | Default | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| disabled | boolean | — | No | Disables the button |
| loading | — | — | No | Displays a loading state on the button |
| square | — | — | No | Removes the padding and forces a square icon-only button |
| data-esds-button-type | 'primary' \| 'primary-destructive' \| 'secondary' \| 'secondary-destructive' \| 'ghost-primary' \| 'ghost-secondary' \| 'ghost-destructive' | — | No | Applies a button type (`primary`, `secondary`, `ghost-*`, …) |
| data-esds-button-size | 'small' \| 'medium' \| 'large' | — | No | Applies a button size (`small`, `medium`, `large`) |

## Examples

### Default

```html
<button
      esds-avatar-button
      type="button"
      data-esds-avatar-size="extra-large"
    >
      <esds-avatar
        shape="circle"
        icon=""
        initials=""></esds-avatar>
    </button>
```

### With Image

```html
<button
      esds-avatar-button
      type="button"
      data-esds-avatar-size="extra-large"
    >
      <esds-avatar
        shape="circle"
        image=""></esds-avatar>
    </button>
```

### With Initials

```html
<button
      esds-avatar-button
      type="button"
      data-esds-avatar-size="extra-large"
    >
      <esds-avatar
        shape="circle"
        initials="AB"></esds-avatar>
    </button>
```

### With Icon

```html
<button
      esds-avatar-button
      type="button"
      data-esds-avatar-size="extra-large"
    >
      <esds-avatar
        shape="circle"
        icon="esds:calendar-user"></esds-avatar>
    </button>
```
