# Typography/Getting Started

> This page describes the typography basics of the design system.

This page describes the typography basics of the design system.

## Available fonts

- [**Infomaniak Sans**](infomaniak-sans.md): `infomaniak-sans`
- [**Infomaniak Mono**](infomaniak-mono.md): `infomaniak-mono`

## Usage

The fonts are distributed by our S3 server: `https://fonts.storage.infomaniak.com/design-system/latest/{font-name}.min.css`.

Where `{font-name}` is the name of the font you want to use: `infomaniak-sans` or `infomaniak-mono`.

### HTML

```html
<link
  rel="preconnect"
  href="https://fonts.storage.infomaniak.com"
  crossorigin
/>
<link
  rel="stylesheet"
  href="https://fonts.storage.infomaniak.com/design-system/latest/{font-name}.min.css"
/>
```

### CSS

```css
@import 'https://fonts.storage.infomaniak.com/design-system/latest/{font-name}.min.css';
```

### Install the fonts locally

Installing the fonts locally is useful for designers who work on Figma files.

#### 1. Download the font files

Download the TTF files from the [design-system repository](https://github.com/Infomaniak/design-system/tree/main/packages/assets/fonts/fonts):

##### Infomaniak Sans

[fonts directory](https://github.com/Infomaniak/design-system/tree/main/packages/assets/fonts/fonts/infomaniak-sans)

- `infomaniak-sans.variable.normal.[opsz,wght].ttf`
- `infomaniak-sans.variable.italic.[opsz,wght].ttf`

##### Infomaniak Mono

[fonts directory](https://github.com/Infomaniak/design-system/tree/main/packages/assets/fonts/fonts/infomaniak-mono)

- `infomaniak-mono.variable.[wght].ttf`

#### 2. Install with Font Book

Double-click each downloaded `.ttf` file. The macOS **Font Book** app opens a preview of the font,
click **Install**. That's it, the font is installed system-wide.

#### 3. Restart Figma (Optional)

If Figma was open, restart it. **Infomaniak Sans**/**Infomaniak Mono** now appear in the font picker and the missing-font warning is gone.

### Content Security Policy (Optional)

Most Infomaniak applications enforce a strict Content Security Policy (CSP). Since the font is fetched from our S3 server, add its host to the `style-src` and `font-src` directives:

```txt
style-src 'self' https://fonts.storage.infomaniak.com;
font-src 'self' https://fonts.storage.infomaniak.com;
```

If your application uses the shared `docker/default.conf` template, add the host to the `$CSP_STYLE` and `$CSP_FONT` variables.
