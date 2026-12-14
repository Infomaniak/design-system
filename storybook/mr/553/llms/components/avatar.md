# Components/Avatar

> [Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2854-2&p=f&t=utLUqVyj1as...

[Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2854-2&p=f&t=utLUqVyj1askiodz-0)

## Usage

Import and register the custom element `esds-avatar`:

```ts
import { EsdsAvatarComponent } from '@infomaniak-design-system/components';

EsdsAvatarComponent.define();
```

```html
<esds-avatar initials="AB"></esds-avatar>
```

## Description

Represents an avatar.

### Image fallback

While the image is loading, or if it fails to load, the avatar displays a fallback content instead, in this order:

1. the `initials`, if provided;
2. otherwise the `icon`, if provided;
3. otherwise a default `esds:user` icon.

The image loading state is reflected on the host as the `data-image-state` attribute (`loading`, `loaded` or `error`); the attribute is absent when no image is provided:

```html
<esds-avatar
  image="avatar.png"
  data-image-state="loaded"
></esds-avatar>
```

### Styles

#### Sizes

List of all available avatar sizes:

- `extra-large` (default): extra-large avatar (48px)
- `large`: large avatar (40px)
- `medium`: medium avatar (32px)
- `small`: small avatar (24px)

##### Import

To import all avatar sizes:

```css
@import '@infomaniak-design-system/tokens/css/modifiers/avatar-size/all.attr.css';
```

Or individually:

```css
@import '@infomaniak-design-system/tokens/css/modifiers/avatar-size/[size].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/avatar-size/large.attr.css'; */
```

##### Apply

Add the attribute `data-esds-avatar-size="[size]"` to apply an avatar size:

```html
<esds-avatar
  data-esds-avatar-size="extra-large"
  initials="AB"
></esds-avatar>
```

## Demo

## API

### Attributes

| Name | Type | Default | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| image | string \| undefined | — | No | Image source url. |
| icon | string \| undefined | — | No | Icon identifier in `prefix:name` format. |
| initials | string \| undefined | — | No | Initials to display. |
| label | string \| undefined | — | No | Label for assistive technologies. |
| shape | 'circle' \| 'square' | — | No | Avatar's shape. |
| data-image-state | 'loading' \| 'loaded' \| 'error' | — | No | Image loading state, absent when no image is provided. |

## Examples

### Default

```html
<esds-avatar
      data-esds-avatar-size="extra-large"
      shape="circle"></esds-avatar>
```

### With Image

```html
<esds-avatar
      data-esds-avatar-size="extra-large"
      shape="circle"
      image=""></esds-avatar>
```

### With Initials

```html
<esds-avatar
      data-esds-avatar-size="extra-large"
      shape="circle"
      initials="AB"></esds-avatar>
```

### With Icon

```html
<esds-avatar
      data-esds-avatar-size="extra-large"
      shape="circle"
      icon="esds:calendar-user"></esds-avatar>
```

### Image Fallback

```html
<style>
      .avatars-container {
        display: flex;
        align-items: center;
        justify-content: start;
        gap: 24px;
      }
    </style>
    <div class="avatars-container">
      <esds-avatar
        data-esds-avatar-size="extra-large"
        shape="circle"
        image="data:image/png;base64,aW52YWxpZA=="
        initials="AB"></esds-avatar>
      <esds-avatar
        data-esds-avatar-size="extra-large"
        shape="circle"
        image="data:image/png;base64,aW52YWxpZA=="
        icon="esds:calendar-user"></esds-avatar>
      <esds-avatar
        data-esds-avatar-size="extra-large"
        shape="circle"
        image="data:image/png;base64,aW52YWxpZA=="></esds-avatar>
    </div>
```

### All Sizes

```html
<esds-avatar shape="circle"></esds-avatar>
```
