import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{a as r,i,n as a,o,r as s,s as c,t as l}from"./injectable-style-sheet-H9q2FvWL.js";var u;function d(){return(d=e((()=>{u=`- [Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2181-799&t=ujLMjTQvGkMfXRoU-0)

## Usage

Import and register the custom attribute \`esds-kbd\`:

\`\`\`ts
import { EsdsKbdAttr } from '@infomaniak-design-system/components';

EsdsKbdAttr.define();
\`\`\`

\`\`\`html
<kbd esds-kbd>K</kbd>
\`\`\`

### Inline in text

A keyboard key reads naturally inline within a sentence:

\`\`\`html
<p>
  Press
  <kbd esds-kbd>K</kbd>
  to open the search.
</p>
\`\`\`

### Multi-key shortcuts

Keep the full combination inside a single \`<kbd esds-kbd>\` element, and wrap the \`+\` separator in a \`<span>\` so each key is its own flex item — the \`gap\` token then spaces the keys evenly:

\`\`\`html
<p>
  Press
  <kbd esds-kbd>⌘<span>+</span>K</kbd>
  to open the command menu.
</p>
\`\`\`

## Description

Adding the custom attribute \`esds-kbd\` to a \`<kbd>\` element applies the \`esds-kbd\` styles to this element.

> [!WARNING]
> The \`esds-kbd\` attribute can only be used on \`<kbd>\` elements.

> [!WARNING]
> It is expected that the \`<kbd esds-kbd>\` element is used as a **child** of a _text container_ like a \`<p>\`, \`<li>\`, \`<button>\` element.
> It is not intended to be used as a standalone/isolated element.

### Sizes

By default, the component uses the medium size. List of all available keyboard key sizes:

- \`medium\` (default)
- \`large\`

#### Import

To import all sizes:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/kbd-size/all.attr.css';
\`\`\`

Or individually:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/kbd-size/[size].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/kbd-size/large.attr.css'; */
\`\`\`

#### Apply

Add the attribute \`data-esds-kbd-size="[size]"\` to apply a keyboard key size:

\`\`\`html
<kbd
  esds-kbd
  data-esds-kbd-size="large"
  >⌘<span>+</span>K
</kbd>
\`\`\`

### Semantics

- Use \`esds-kbd\` for keyboard keys and shortcuts only. For inline code, use a \`<code>\` element instead so assistive technology conveys the right meaning.
- Do not rely on the key alone to convey an action; always pair it with a descriptive label, such as the text of the button or menu it sits beside.
- Use the same casing and symbols the user sees on their physical keyboard so the displayed key matches what they press.

Its appearance is driven by the design tokens; changes to the look belong to the token layer, not to component consumers.

### Symbol glyphs

Accessibility checkers such as axe report symbol glyphs like \`⌘\` as an _incomplete_ \`color-contrast\` result ("Element content contains only non-text characters"): a glyph is not classified as text, so the ratio cannot be computed automatically. This is a manual-review item, not a failure — the glyph is painted with the same color as regular text (\`--esds-kbd-content-color\`), so it passes whenever text does.

## Demo
`})))()}var f;function p(){return(p=e((()=>{f=`kbd[esds-kbd]{box-sizing:border-box;align-items:center;gap:var(--esds-kbd-gap);padding:var(--esds-kbd-padding-block) var(--esds-kbd-padding-inline);background-color:var(--esds-kbd-background-color);border:var(--esds-kbd-border-width) solid var(--esds-kbd-border-color);border-radius:var(--esds-kbd-border-radius);color:var(--esds-kbd-content-color);font:var(--esds-kbd-font);display:inline-flex}`})))()}var m,h;function g(){return(g=e((()=>{a(),r(),p(),m=l.parse(f),h=class e extends i{static define({registry:t=s.root}={}){t.defineOptionally(`esds-kbd`,e)}#e;constructor(e){if(e.ownerElement?.tagName!==`KBD`)throw Error(`esds-kbd attribute can only be used on <kbd> elements`);super(e)}connectedCallback(){this.#e=m.injectFrom(this.ownerElement)}disconnectedCallback(){this.#e?.(),this.#e=void 0}}})))()}var _,v,y,b,x,S,C;function w(){return(w=e((()=>{n(),c(),r(),d(),g(),_=o(e=>{h.define({registry:s.of(e.ownerDocument)})}),v=[`medium`,`large`],y={title:`Components/Kbd`,component:`esds-kbd`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:u}}}},b={args:{text:`/`,"data-esds-kbd-size":`medium`},argTypes:{text:{table:{category:`Demo inputs`}},"data-esds-kbd-size":{control:`select`,options:v,table:{category:`attributes`}}},render:e=>t`<p>
      Press
      <kbd
        ${_}
        esds-kbd
        data-esds-kbd-size=${e[`data-esds-kbd-size`]}
        >${e.text}</kbd
      >
      to open the search.
    </p>`},x={parameters:{docs:{description:{story:"Multi-key shortcuts stay within a single `<kbd esds-kbd>` element. Wrap the `+` separator in a `<span>` so each key is its own flex item and the gap token applies between them, e.g. `<kbd esds-kbd>⌘<span>+</span>K</kbd>`."}}},render:()=>t`
    <p>
      Press
      <kbd
        ${_}
        esds-kbd
        >⌘<span>+</span>K</kbd
      >
      to open the command menu.
    </p>
  `},S={parameters:{docs:{description:{story:`Modifier and special keys are plain Unicode characters. Copy the glyph you need from the canvas, or the ready-to-use markup from the source below.`}}},render:()=>t`
    <div style="display: flex; flex-wrap: wrap; gap: var(--esds-spacing-sm);">
      <kbd
        ${_}
        esds-kbd
        >⇧</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⌥</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⌘</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⌃</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⏎</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⌫</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⇥</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⎋</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⇪</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >⏏</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >←</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >↑</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >→</kbd
      >
      <kbd
        ${_}
        esds-kbd
        >↓</kbd
      >
    </div>
  `},C=[`Default`,`Shortcut`,`SpecialKeys`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    text: '/',
    'data-esds-kbd-size': 'medium',
  },
  argTypes: {
    text: { table: { category: 'Demo inputs' } },
    'data-esds-kbd-size': {
      control: 'select',
      options: KBD_SIZES,
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html\`<p>
      Press
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        data-esds-kbd-size=\${args['data-esds-kbd-size']}
        >\${args.text}</kbd
      >
      to open the search.
    </p>\`,
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story:
          'Multi-key shortcuts stay within a single \`<kbd esds-kbd>\` element. Wrap the \`+\` separator in a \`<span>\` so each key is its own flex item and the gap token applies between them, e.g. \`<kbd esds-kbd>⌘<span>+</span>K</kbd>\`.',
      },
    },
  },
  render: () => html\`
    <p>
      Press
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⌘<span>+</span>K</kbd
      >
      to open the command menu.
    </p>
  \`,
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story:
          'Modifier and special keys are plain Unicode characters. Copy the glyph you need from the canvas, or the ready-to-use markup from the source below.',
      },
    },
  },
  render: () => html\`
    <div style="display: flex; flex-wrap: wrap; gap: var(--esds-spacing-sm);">
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⇧</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⌥</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⌘</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⌃</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⏎</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⌫</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⇥</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⎋</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⇪</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >⏏</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >←</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >↑</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >→</kbd
      >
      <kbd
        \${defineEsdsKbdAttr}
        esds-kbd
        >↓</kbd
      >
    </div>
  \`,
}`,...S.parameters?.docs?.source}}}})))()}w();export{b as Default,x as Shortcut,S as SpecialKeys,C as __namedExportsOrder,y as default};