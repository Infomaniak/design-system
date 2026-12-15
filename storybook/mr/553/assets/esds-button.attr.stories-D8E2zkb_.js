import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{c as r,o as i}from"./iframe-BXLhwFGJ.js";import{r as a,t as o}from"./if-defined-B6wS-sCv.js";import{a as s,o as c,r as l,s as u}from"./injectable-style-sheet-H9q2FvWL.js";import{n as d,t as f}from"./esds-button.attr-DKKiiJ1R.js";function p(e){return e.nodeType===Node.DOCUMENT_NODE}function m(e){return e instanceof ShadowRoot}var h;function g(){return(g=e((()=>{h=class e{static parse(t,n){let r=new CSSStyleSheet(n);return r.replaceSync(t),new e(r)}#e;#t;constructor(e){this.#e=e,this.#t=new WeakMap}inject(e){let t=this.#t.get(e);t===void 0?(this.#t.set(e,1),e.adoptedStyleSheets.push(this.#e)):this.#t.set(e,t+1);let n=!1;return()=>{n||(n=!0,this.#n(e))}}#n(e){let t=this.#t.get(e);if(t===1){this.#t.delete(e);let t=e.adoptedStyleSheets.indexOf(this.#e);t!==-1&&e.adoptedStyleSheets.splice(t,1)}else this.#t.set(e,t-1)}#r(e){let t=e;for(;t!==null;)if(p(t)||m(t))return t;else t=t.parentNode;throw Error(`Could not find container`)}injectFrom(e){return this.inject(this.#r(e))}}})))()}var _,v;function y(){return(y=e((()=>{_=class{#e;constructor(e){this.#e=e}get ownerElement(){return this.#e.ownerElement}get name(){return this.#e.name}get value(){return this.#e.value}set value(e){this.#e.value=e}},v=class e{static#e=new WeakMap;static get root(){return this.of(document)}static of(t){let n=this.#e.get(t);return n===void 0&&(n=new e(t),this.#e.set(t,n)),n}#t;#n=new Map;#r=new WeakMap;#i=new WeakMap;#a=new WeakMap;#o=new WeakMap;#s=new MutationObserver(e=>{for(let t=0;t<e.length;t++){let{type:n,target:r,attributeName:i,addedNodes:a,removedNodes:o}=e[t];if(n===`attributes`){if(!(r instanceof Element))throw Error(`Expected Element.`);if(i===null)throw Error(`Expected attributeName not to be null.`);let n=r.attributes.getNamedItem(i)??this.#u(r,i);if(n===void 0)continue;this.#d(r,i,n);let a=n.value;for(let r=t+1;r<e.length;r++){let t=e[r];if(t.type===`attributes`&&t.target===n.ownerElement&&t.attributeName===n.name){a=t.oldValue;break}}this.#m(n,a)}else if(n===`childList`){for(let e of o)this.#f(e);for(let e of a)this.#f(e)}}});#c=new Map;constructor(e){this.#t=e}get root(){return this.#t}#l(e){let t=this.#n.get(e.name);if(t===void 0)throw Error(`Missing entry for attribute ${JSON.stringify(e.name)}`);let n=this.#r.get(e);return n===void 0&&(n=new t(e),this.#r.set(e,n)),n}#u(e,t){return this.#i.get(e)?.get(t)}#d(e,t,n){let r=this.#i.get(e);n===void 0?r!==void 0&&(r.delete(t),r.size===0&&this.#i.delete(e)):(r===void 0&&(r=new Map,this.#i.set(e,r)),r.set(t,n))}#f(e=this.#t){if(e.nodeType===Node.COMMENT_NODE||e.nodeType===Node.TEXT_NODE)return;let t=this.#t.createTreeWalker(e,NodeFilter.SHOW_ELEMENT);for(e.nodeType===Node.ELEMENT_NODE&&this.#p(e);t.nextNode();)this.#p(t.currentNode)}#p(e){let t=new Set,n=this.#i.get(e);if(n!==void 0)for(let r of n.values())t.add(r),e.attributes.getNamedItem(r.name)!==r&&this.#d(e,r.name,void 0);for(let n of e.attributes)this.#n.has(n.name)&&!t.has(n)&&(t.add(n),this.#d(e,n.name,n));for(let e of t)this.#m(e)}#m(e,t=e.value){let n=this.#l(e),r=e.ownerElement!==null&&e.ownerElement.isConnected&&t!==null,i=this.#a.get(n);(i===void 0||r!==i)&&(this.#a.set(n,r),r?n.connectedCallback?.():n.disconnectedCallback?.());let a=this.#o.get(n)??null,o=e.ownerElement===null?null:t;o!==a&&(o===null?this.#o.delete(n):(this.#o.set(n,o),a!==null&&n.changedCallback?.(a,o)))}define(e,t){if(!/^[a-z]+(-[a-z\d]+)+$/.test(e)||e.startsWith(`aria-`)||e.startsWith(`data-`))throw Error(`Invalid name ${JSON.stringify(e)}`);if(this.#n.has(e))throw Error(`CustomAttribute ${JSON.stringify(e)} already registered`);this.#n.set(e,t),this.#s.observe(this.#t,{childList:!0,subtree:!0,attributes:!0,attributeOldValue:!0,attributeFilter:Array.from(this.#n.keys())});for(let t of this.#t.querySelectorAll(`[${e}]`))this.#p(t);let n=this.#c.get(e);if(n!==void 0){for(let{resolve:e}of n)e(t);this.#c.delete(e)}}defineOptionally(e,t){this.#n.has(e)||this.define(e,t)}get(e){return this.#n.get(e)}whenDefined(e){let t=this.#n.get(e);if(t===void 0){let t=Promise.withResolvers(),n=this.#c.get(e);return n===void 0&&(n=[],this.#c.set(e,n)),n.push(t),t.promise}return Promise.resolve(t)}}})))()}var b;function x(){return(x=e((()=>{b=`kbd[esds-kbd]{box-sizing:border-box;align-items:center;gap:var(--esds-kbd-gap);padding:var(--esds-kbd-padding-block) var(--esds-kbd-padding-inline);background-color:var(--esds-kbd-background-color);border:var(--esds-kbd-border-width) solid var(--esds-kbd-border-color);border-radius:var(--esds-kbd-border-radius);color:var(--esds-kbd-content-color);font:var(--esds-kbd-font);display:inline-flex}`})))()}var S,C;function w(){return(w=e((()=>{g(),y(),x(),S=h.parse(b),C=class e extends _{static define({registry:t=v.root}={}){t.defineOptionally(`esds-kbd`,e)}#e;constructor(e){if(e.ownerElement?.tagName!==`KBD`)throw Error(`esds-kbd attribute can only be used on <kbd> elements`);super(e)}connectedCallback(){this.#e=S.injectFrom(this.ownerElement)}disconnectedCallback(){this.#e?.(),this.#e=void 0}}})))()}var T;function E(){return(E=e((()=>{T=`- [Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=1473-1429&t=ZWopR2KZ2XXD2MTX-0)

## Usage

Import and register the custom attribute \`esds-button\`:

\`\`\`ts
import { EsdsButtonAttr } from '@infomaniak-design-system/components';

EsdsButtonAttr.define();
\`\`\`

\`\`\`html
<button
  esds-button
  type="button"
>
  Button
</button>
\`\`\`

\`\`\`html
<a
  esds-button
  href="#"
>
  Button link
</a>
\`\`\`

Use \`<button>\` for an action (submit a form, toggle, in-page script) and \`<a href>\` for navigation: the styled anchor keeps its native link semantics — announced as a link, activated with Enter, openable in a new tab.

> [!WARNING]
> A \`<button>\` without an explicit \`type\` attribute defaults to \`type="submit"\`, see [The \`type\` attribute](#the-type-attribute) below.

## Description

Adding the custom attribute \`esds-button\` to a \`<button>\` or \`<a>\` element, applies the \`esds-button\` styles to this element.

### The \`type\` attribute

Per the HTML spec, the default value of the \`type\` attribute on a \`<button>\` element is \`submit\`, not \`button\` (see [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button#type)).

Inside a \`<form>\`, a \`type="submit"\` button submits the form when activated. When not intended, this breaks the experience: the browser navigates away or reloads the page and unsaved state is lost.

Always set the type explicitly:

\`\`\`html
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
\`\`\`

### Styles

#### Types

List of all available button types:

- \`primary\` (default): for a primary button
- \`primary-destructive\`: for a destructive button
- \`secondary\`: for a secondary button
- \`secondary-destructive\`: for a secondary destructive button
- \`ghost-primary\`: for a ghost button
- \`ghost-secondary\`: for a ghost secondary button
- \`ghost-destructive\`: for a ghost destructive button

##### Import

To import all button types:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/button-type/all.attr.css';
\`\`\`

Or individually:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/button-type/[type].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/button-type/primary.attr.css'; */
\`\`\`

##### Apply

Add the attribute \`data-esds-button-type="[type]"\` to apply a button type:

\`\`\`html
<button
  esds-button
  type="button"
  data-esds-button-type="primary"
>
  Button
</button>
\`\`\`

#### Sizes

List of all available button sizes:

- \`small\`: for a small button
- \`medium\` (default): for a medium button
- \`large\`: for a large button

##### Import

To import all button sizes:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/button-size/all.attr.css';
\`\`\`

Or individually:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/button-size/[size].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/button-size/small.attr.css'; */
\`\`\`

##### Apply

Add the attribute \`data-esds-button-size="[size]"\` to apply a button size:

\`\`\`html
<button
  esds-button
  type="button"
  data-esds-button-size="medium"
>
  Button
</button>
\`\`\`

Both \`data-esds-button-type\` and \`data-esds-button-size\` can be combined:

\`\`\`html
<button
  esds-button
  type="button"
  data-esds-button-type="primary"
  data-esds-button-size="medium"
>
  Button
</button>
\`\`\`

## Accessibility

The custom attribute never overrides the element's native semantics: no \`role\` is ever set, and an author-defined accessible name is always preserved.

### Links styled as buttons

An \`<a esds-button href>\` keeps its implicit \`link\` role:

- announced as a **link**, not a button — it stays in links navigation (screen-reader links list, VoiceOver rotor);
- activated with **Enter**, as natively; **Space** is left untouched and scrolls the page;
- cmd/middle-click, "open in a new tab" and "copy link address" keep working.

If a control should be announced as a button, use \`<button esds-button>\` — including for scripted triggers. Do not use an \`<a>\` without \`href\`: it has no implicit role, and the attribute will not compensate for it.

### Disabled and loading links

\`disabled\` and \`loading\` are not valid HTML attributes on \`<a>\`: the custom attribute mirrors them to \`aria-disabled\`/\`aria-busy\`, removes the link from the tab order (\`tabindex="-1"\`) and makes it inert while pressed. The spinner is a CSS pseudo-element that is not exposed to assistive technologies.

Note: [ARIA in HTML](https://www.w3.org/TR/html-aria/) marks \`aria-disabled\` on an \`a[href]\` as _not recommended_ (its endorsed pattern removes \`href\` and sets an explicit \`role="link"\`). The pragmatic pattern above is kept — same as Bootstrap's disabled links — and should only be revisited if it causes a real-world issue.

### Icon-only buttons

An icon-only button (e.g. a \`square\` button with only an \`esds-icon\` inside) has no discernible text: \`esds-icon\` renders a decorative SVG that contributes no accessible name. Give it one, in order of preference:

1. **Visible text content** — the best option, but not applicable to truly icon-only buttons.
2. **Visually-hidden text** inside the button (see [MDN: icon buttons](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/button_role#icon_buttons)) — the name lives next to the icon and survives machine translation.
3. **An author-defined \`aria-label\`** on the button — pragmatic and fully supported by assistive technologies.

## Demo
`})))()}var D,O,k,A,j,M,N,P,F,I,L,R;function z(){return(z=e((()=>{r(),w(),n(),o(),u(),s(),E(),d(),i.define(),D=c(e=>{f.define({registry:l.of(e.ownerDocument)}),C.define({registry:l.of(e.ownerDocument)})}),O={title:`Components/Button`,component:`esds-button`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:T}}}},k=[`primary`,`primary-destructive`,`secondary`,`secondary-destructive`,`ghost-primary`,`ghost-secondary`,`ghost-destructive`],A=[`small`,`medium`,`large`],j=t`<style>
  .buttons-container {
    display: grid;
    grid-template-columns: repeat(2, auto);
    align-items: center;
    justify-content: start;
    justify-items: start;
    gap: 16px 12px;
  }
</style>`,M={args:{disabled:!1,loading:!1,square:!1,content:`Text content`,"data-esds-button-type":`primary`,"data-esds-button-size":`medium`},argTypes:{content:{table:{category:`Demo inputs`}}},render:e=>t`<button
      ${D}
      esds-button
      type="button"
      ?disabled=${e.disabled}
      ?loading=${e.loading}
      ?square=${e.square}
      data-esds-button-type=${a(e[`data-esds-button-type`])}
      data-esds-button-size=${a(e[`data-esds-button-size`])}
      @click="${()=>console.log(`clicked`)}"
    >
      <esds-icon name="esds:plus"></esds-icon>
      ${e.content}
      <kbd esds-kbd="">⌘</kbd>
    </button>`},N={args:{disabled:!1,loading:!1,square:!1,content:`Link content`,href:`https://infomaniak.com`},argTypes:{content:{table:{category:`Demo inputs`}},href:{table:{category:`attributes`}},"data-esds-button-type":{table:{disable:!0}},"data-esds-button-size":{table:{disable:!0}}},render:e=>t`<a
      ${D}
      esds-button
      href="${e.href}"
      target="_blank"
      ?disabled=${e.disabled}
      ?loading=${e.loading}
      ?square=${e.square}
    >
      <esds-icon name="esds:plus"></esds-icon>
      ${e.content}
    </a>`},P={args:{disabled:!1,loading:!1,square:!1,content:`Text content`},argTypes:{content:{table:{category:`Demo inputs`}},"data-esds-button-type":{table:{disable:!0}},"data-esds-button-size":{table:{disable:!0}}},render:e=>t`<button
      ${D}
      esds-button
      type="button"
      ?disabled=${e.disabled}
      ?loading=${e.loading}
      ?square=${e.square}
    >
      ${e.content}
    </button>`},F={args:{disabled:!1,loading:!1},argTypes:{square:{table:{disable:!0}},"data-esds-button-type":{table:{disable:!0}},"data-esds-button-size":{table:{disable:!0}}},render:e=>t`
    ${j}
    <div class="buttons-container">
      ${k.map(n=>t`
          <button
            ${D}
            esds-button
            type="button"
            data-esds-button-type=${a(n)}
            ?disabled=${e.disabled}
            ?loading=${e.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
            ${n}
          </button>
          <button
            ${D}
            esds-button
            type="button"
            data-esds-button-type=${a(n)}
            square
            aria-label=${n}
            ?disabled=${e.disabled}
            ?loading=${e.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
          </button>
        `)}
    </div>
  `},I={args:{disabled:!1,loading:!1},argTypes:{square:{table:{disable:!0}},"data-esds-button-type":{table:{disable:!0}},"data-esds-button-size":{table:{disable:!0}}},render:e=>t`
    ${j}
    <div class="buttons-container">
      ${A.map(n=>t`
          <button
            ${D}
            esds-button
            type="button"
            data-esds-button-size=${a(n)}
            ?disabled=${e.disabled}
            ?loading=${e.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
            ${n}
          </button>
          <button
            ${D}
            esds-button
            type="button"
            data-esds-button-size=${a(n)}
            square
            aria-label=${n}
            ?disabled=${e.disabled}
            ?loading=${e.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
          </button>
        `)}
    </div>
  `},L={parameters:{docs:{description:{story:"Both elements carry an author-defined `aria-label` and identical content: the custom attribute preserves it on both element types, so that screen readers announce a unique accessible name per control."}}},render:()=>t`
    ${j}
    <div class="buttons-container">
      <a
        ${D}
        esds-button
        href="#"
        aria-label="open link"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </a>
      <button
        ${D}
        esds-button
        type="button"
        aria-label="open button"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </button>
    </div>
  `},R=[`Button`,`Link`,`TextOnly`,`Types`,`Sizes`,`AuthorAriaLabel`],M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: false,
    loading: false,
    square: false,
    content: 'Text content',
    'data-esds-button-type': 'primary',
    'data-esds-button-size': 'medium',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
  },
  render: (args) =>
    html\`<button
      \${defineEsdsButtonAttr}
      esds-button
      type="button"
      ?disabled=\${args.disabled}
      ?loading=\${args.loading}
      ?square=\${args.square}
      data-esds-button-type=\${ifDefined(args['data-esds-button-type'])}
      data-esds-button-size=\${ifDefined(args['data-esds-button-size'])}
      @click="\${() => console.log('clicked')}"
    >
      <esds-icon name="esds:plus"></esds-icon>
      \${args.content}
      <kbd esds-kbd="">⌘</kbd>
    </button>\`,
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: false,
    loading: false,
    square: false,
    content: 'Link content',
    href: 'https://infomaniak.com',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
    // The type/size are demonstrated in the Button story; they would be dead controls here.
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) =>
    html\`<a
      \${defineEsdsButtonAttr}
      esds-button
      href="\${args.href}"
      target="_blank"
      ?disabled=\${args.disabled}
      ?loading=\${args.loading}
      ?square=\${args.square}
    >
      <esds-icon name="esds:plus"></esds-icon>
      \${args.content}
    </a>\`,
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: false,
    loading: false,
    square: false,
    content: 'Text content',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    // The type/size are demonstrated in the Button story; they would be dead controls here.
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) =>
    html\`<button
      \${defineEsdsButtonAttr}
      esds-button
      type="button"
      ?disabled=\${args.disabled}
      ?loading=\${args.loading}
      ?square=\${args.square}
    >
      \${args.content}
    </button>\`,
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: false,
    loading: false,
  },
  argTypes: {
    // Static grids: each row sets its own variant/size, so the CEM controls would be dead.
    square: { table: { disable: true } },
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) => html\`
    \${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      \${BUTTON_TYPES.map(
        (variant) => html\`
          <button
            \${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-type=\${ifDefined(variant)}
            ?disabled=\${args.disabled}
            ?loading=\${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
            \${variant}
          </button>
          <button
            \${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-type=\${ifDefined(variant)}
            square
            aria-label=\${variant}
            ?disabled=\${args.disabled}
            ?loading=\${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
          </button>
        \`,
      )}
    </div>
  \`,
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: false,
    loading: false,
  },
  argTypes: {
    // Static grids: each row sets its own variant/size, so the CEM controls would be dead.
    square: { table: { disable: true } },
    'data-esds-button-type': { table: { disable: true } },
    'data-esds-button-size': { table: { disable: true } },
  },
  render: (args) => html\`
    \${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      \${BUTTON_SIZES.map(
        (variant) => html\`
          <button
            \${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-size=\${ifDefined(variant)}
            ?disabled=\${args.disabled}
            ?loading=\${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
            \${variant}
          </button>
          <button
            \${defineEsdsButtonAttr}
            esds-button
            type="button"
            data-esds-button-size=\${ifDefined(variant)}
            square
            aria-label=\${variant}
            ?disabled=\${args.disabled}
            ?loading=\${args.loading}
          >
            <esds-icon name="esds:plus"></esds-icon>
          </button>
        \`,
      )}
    </div>
  \`,
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story:
          'Both elements carry an author-defined \`aria-label\` and identical content: the custom attribute preserves it on both element types, so that screen readers announce a unique accessible name per control.',
      },
    },
  },
  render: () => html\`
    \${BUTTON_GRID_STYLES}
    <div class="buttons-container">
      <a
        \${defineEsdsButtonAttr}
        esds-button
        href="#"
        aria-label="open link"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </a>
      <button
        \${defineEsdsButtonAttr}
        esds-button
        type="button"
        aria-label="open button"
      >
        <esds-icon name="esds:plus"></esds-icon>
        open
      </button>
    </div>
  \`,
}`,...L.parameters?.docs?.source}}}})))()}z();export{L as AuthorAriaLabel,M as Button,N as Link,I as Sizes,P as TextOnly,F as Types,R as __namedExportsOrder,O as default};