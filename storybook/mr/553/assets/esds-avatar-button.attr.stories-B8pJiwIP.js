import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{r,t as i}from"./if-defined-B6wS-sCv.js";import{a,n as o,o as s,r as c,s as l,t as u}from"./injectable-style-sheet-H9q2FvWL.js";import{a as d,i as f,n as p,o as m,r as h,t as g}from"./esds-avatar.component-rvm9BidD.js";import{n as _,t as v}from"./esds-button.attr-DKKiiJ1R.js";var y;function b(){return(b=e((()=>{y=`[Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2854-2&p=f&t=utLUqVyj1askiodz-0)

## Usage

Import and register the custom attribute \`esds-avatar-button\`:

\`\`\`ts
import { EsdsAvatarButtonAttr } from '@infomaniak-design-system/components';

EsdsAvatarButtonAttr.define();
\`\`\`

\`\`\`html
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
\`\`\`

> [!NOTE]
> The \`data-esds-avatar-size\` **MUST** be placed on the \`button\` instead of the \`avatar\`.

## Description

A wrapper to create a _button_ around an avatar.

It inherits the same behavior and properties as the [esds-button](./?path=/docs/components-button--docs).

## Demo
`})))()}var x;function S(){return(S=e((()=>{x=`[esds-avatar-button]{appearance:none;box-sizing:border-box;cursor:default;border-radius:var(--esds-avatar-border-radius-circle);background:0 0;border:none;justify-content:center;align-items:center;gap:0;width:auto;margin:0;padding:0;text-decoration:none;display:inline-flex}[esds-avatar-button]:focus-visible{outline:var(--esds-focus-border-width) solid var(--esds-focus-border-color);outline-offset:var(--esds-focus-border-offset);border-radius:var(--esds-avatar-border-radius-circle)}[esds-avatar-button]>esds-avatar{transition:background-color var(--esds-button-transition), opacity var(--esds-button-transition)}[esds-avatar-button]>esds-avatar:after{transition:background-color var(--esds-button-transition)}[esds-avatar-button]:not(:disabled,[disabled]):hover>esds-avatar[data-image-state=loaded],[esds-avatar-button]:not(:disabled,[disabled]):active>esds-avatar[data-image-state=loaded]{background-color:var(--esds-avatar-background-color);position:relative}[esds-avatar-button]:not(:disabled,[disabled]):hover>esds-avatar[data-image-state=loaded]:after,[esds-avatar-button]:not(:disabled,[disabled]):active>esds-avatar[data-image-state=loaded]:after{content:"";background-color:#0000;position:absolute;inset:0}[esds-avatar-button]:not(:disabled,[disabled]):hover>esds-avatar:not([data-image-state=loaded]){background-color:color-mix(in srgb, rgb(from var(--esds-avatar-color-state-hover) r g b/100%) calc(var(--esds-avatar-color-state-hover-a) * 100%), rgb(from var(--esds-avatar-background-color) r g b/100%) calc(var(--esds-avatar-background-color-a) * (1 - var(--esds-avatar-color-state-hover-a)) * 100%))}[esds-avatar-button]:not(:disabled,[disabled]):hover>esds-avatar[data-image-state=loaded]:after{background-color:var(--esds-avatar-color-state-hover)}[esds-avatar-button]:not(:disabled,[disabled]):active>esds-avatar:not([data-image-state=loaded]){background-color:color-mix(in srgb, rgb(from var(--esds-avatar-color-state-pressed) r g b/100%) calc(var(--esds-avatar-color-state-pressed-a) * 100%), rgb(from var(--esds-avatar-background-color) r g b/100%) calc(var(--esds-avatar-background-color-a) * (1 - var(--esds-avatar-color-state-pressed-a)) * 100%))}[esds-avatar-button]:not(:disabled,[disabled]):active>esds-avatar[data-image-state=loaded]:after{background-color:var(--esds-avatar-color-state-pressed)}[esds-avatar-button]:is(:disabled,[disabled]){cursor:not-allowed}[esds-avatar-button]:is(:disabled,[disabled])>esds-avatar{background-color:var(--esds-avatar-background-color-disabled);color:var(--esds-avatar-content-color-disabled)}[esds-avatar-button]:is(:disabled,[disabled])>esds-avatar[data-image-state=loaded]{opacity:var(--esds-avatar-opacity-disabled)}[esds-avatar-button]:has(>esds-avatar[shape=square]){border-radius:var(--esds-avatar-border-radius-square)}[esds-avatar-button]:has(>esds-avatar[shape=square]):focus-visible{border-radius:var(--esds-avatar-border-radius-square)}`})))()}var C,w;function T(){return(T=e((()=>{o(),a(),_(),S(),C=u.parse(x),w=class e extends v{static define({registry:t=c.root}={}){t.defineOptionally(`esds-avatar-button`,e),v.define()}#e;connectedCallback(){super.connectedCallback(),this.#e=C.injectFrom(this.ownerElement)}disconnectedCallback(){super.disconnectedCallback(),this.#e?.(),this.#e=void 0}}})))()}var E,D,O,k,A,j,M;function N(){return(N=e((()=>{n(),i(),l(),a(),m(),p(),b(),T(),g.define(),E=s(e=>{w.define({registry:c.of(e.ownerDocument)})}),D={title:`Components/Avatar/Avatar Button`,component:`esds-avatar-button`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:y}}},args:{shape:`circle`,"data-esds-avatar-size":`extra-large`,disabled:!1,loading:!1,image:d,icon:``,initials:``},argTypes:{shape:{control:`select`,options:h,table:{category:`attributes`}},"data-esds-avatar-size":{control:`select`,options:f,table:{category:`attributes`}},image:{table:{category:`attributes`}},icon:{table:{category:`attributes`}},initials:{table:{category:`attributes`}},square:{table:{disable:!0}},"data-esds-button-type":{table:{disable:!0}},"data-esds-button-size":{table:{disable:!0}}}},O={render:e=>t`
    <button
      ${E}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="${e[`data-esds-avatar-size`]}"
      ?disabled=${e.disabled}
      ?loading=${e.loading}
    >
      <esds-avatar
        shape="${r(e.shape)}"
        image="${r(e.image)}"
        icon="${r(e.icon)}"
        initials="${r(e.initials)}"
      ></esds-avatar>
    </button>
  `},k={render:e=>t`
    <button
      ${E}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="${e[`data-esds-avatar-size`]}"
      ?disabled=${e.disabled}
      ?loading=${e.loading}
    >
      <esds-avatar
        shape="${r(e.shape)}"
        image="${d}"
      ></esds-avatar>
    </button>
  `},A={render:e=>t`
    <button
      ${E}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="${e[`data-esds-avatar-size`]}"
      ?disabled=${e.disabled}
      ?loading=${e.loading}
    >
      <esds-avatar
        shape="${r(e.shape)}"
        initials="AB"
      ></esds-avatar>
    </button>
  `},j={render:e=>t`
    <button
      ${E}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="${e[`data-esds-avatar-size`]}"
      ?disabled=${e.disabled}
      ?loading=${e.loading}
    >
      <esds-avatar
        shape="${r(e.shape)}"
        icon="esds:calendar-user"
      ></esds-avatar>
    </button>
  `},M=[`Default`,`WithImage`,`WithInitials`,`WithIcon`],O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  render: (args) => html\`
    <button
      \${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="\${args['data-esds-avatar-size']}"
      ?disabled=\${args.disabled}
      ?loading=\${args.loading}
    >
      <esds-avatar
        shape="\${ifDefined(args.shape)}"
        image="\${ifDefined(args.image)}"
        icon="\${ifDefined(args.icon)}"
        initials="\${ifDefined(args.initials)}"
      ></esds-avatar>
    </button>
  \`,
}`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: (args) => html\`
    <button
      \${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="\${args['data-esds-avatar-size']}"
      ?disabled=\${args.disabled}
      ?loading=\${args.loading}
    >
      <esds-avatar
        shape="\${ifDefined(args.shape)}"
        image="\${AVATAR_STORY_IMAGE}"
      ></esds-avatar>
    </button>
  \`,
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  render: (args) => html\`
    <button
      \${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="\${args['data-esds-avatar-size']}"
      ?disabled=\${args.disabled}
      ?loading=\${args.loading}
    >
      <esds-avatar
        shape="\${ifDefined(args.shape)}"
        initials="AB"
      ></esds-avatar>
    </button>
  \`,
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: (args) => html\`
    <button
      \${defineEsdsAvatarButtonAttr}
      esds-avatar-button
      type="button"
      data-esds-avatar-size="\${args['data-esds-avatar-size']}"
      ?disabled=\${args.disabled}
      ?loading=\${args.loading}
    >
      <esds-avatar
        shape="\${ifDefined(args.shape)}"
        icon="esds:calendar-user"
      ></esds-avatar>
    </button>
  \`,
}`,...j.parameters?.docs?.source}}}})))()}N();export{O as Default,j as WithIcon,k as WithImage,A as WithInitials,M as __namedExportsOrder,D as default};