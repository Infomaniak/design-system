# Typography/Infomaniak Mono

> The _monospace_ font family is "**Infomaniak Mono**".

The _monospace_ font family is "**Infomaniak Mono**".

## Preview

<table>
  <tr>
    <td>
      <FontPreview
        fontFamily={'var(--esds-font-family-mono), monospace'}
        fontWeight={'var(--esds-font-weight-regular)'}
      ></FontPreview>
    </td>
    <td>font.family.mono</td>
    <td>font.weight.regular</td>
  </tr>
  <tr>
    <td>
      <FontPreview
        fontFamily={'var(--esds-font-family-mono), monospace'}
        fontWeight={'var(--esds-font-weight-semibold)'}
      ></FontPreview>
    </td>
    <td>font.family.mono</td>
    <td>font.weight.semibold</td>
  </tr>
</table>

## URL

```text
https://fonts.storage.infomaniak.com/design-system/latest/infomaniak-mono.min.css
```

## Applying the font

Use the CSS variable `--esds-font-family-mono` to apply the font to an element:

```css
.monospace {
  font-family: var(--esds-font-family-mono), monospace;
}
```

## Typography

[Monospace Typography tokens](../design-tokens/t2/typography.md) group the font family, size, weight, etc. into a single token: `typography.mono.{xs..3xl}.{base|emphasized}`.

It makes it easier to apply the expected font:

```css
font: var(--esds-typography-mono-md-base);
```

## Applying typography

### Headings

Headings are used to break up content into sections to provide a clear hierarchy of information.

#### Tailwind

On projects using Tailwind-based UI elements, we provide the custom class `esds-heading-mono-*` to apply _monospace_ `heading` text styles to elements:

```html
<h1 class="esds-heading-mono-md">Large text</h1>
```

For `emphasized` text, you may use the `esds-heading-mono-{xs..md}-emphasized` class.

#### Tokens

[Monospace Heading tokens](../design-tokens/t3/heading.md) are defined by the `heading.mono.{xs..md}.font.{base,emphasized}` design tokens.

Here's an example of how to apply raw styles:

```html
<h1 style="font: var(--esds-heading-mono-md-font-base)">Heading 1</h1>
```

### Body Text

Body texts are used as blocks or lines of text.

#### Tailwind

On projects using Tailwind-based UI elements, we provide the custom class `esds-body-mono-*` to apply _monospace_ `body` text styles to elements:

```html
<p class="esds-body-mono-sm">
  This is a sample paragraph showing how text will appear in your application. It demonstrates the
  font style, size, and spacing that will be used throughout your content.
</p>
```

For `emphasized` text, you may use the `esds-body-mono-{xs..lg}-emphasized` class.

#### Tokens

[Monospace Body tokens](../design-tokens/t3/body.md) are defined by the `body.mono.{xs..lg}.font.{base,emphasized}` design tokens.

Here's an example of how to apply raw styles:

```html
<p style="font: var(--esds-body-mono-md-font-base)">
  This is a sample paragraph showing how text will appear in your application. It demonstrates the
  font style, size, and spacing that will be used throughout your content.
</p>
```
