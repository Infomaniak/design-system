import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{c as r,o as i}from"./iframe-CblF_6Om.js";import{a,i as o,n as s,o as c,r as l,s as u,t as d}from"./injectable-style-sheet-Ckfx3tlL.js";var f;function p(){return(p=e((()=>{f=`- [Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=1473-1429&t=ZWopR2KZ2XXD2MTX-0)

## Usage

Import and register the custom attribute \`esds-text-link\`:

\`\`\`ts
import { EsdsTextLinkAttr } from '@infomaniak-design-system/components';

EsdsTextLinkAttr.define();
\`\`\`

\`\`\`html
<a
  esds-text-link
  href="https://example.com"
>
  Link text
</a>
\`\`\`

> [!WARNING]
> It is expected that the \`<a esds-text-link>\` element is used as a **child** of a _text container_ like a \`<p>\`, \`<li>\`, \`<td>\` element.
> It is not intended to be used as a standalone/isolated element like a button.

\`\`\`html
<p>
  You have no products.
  <a
    esds-text-link
    href="https://shop.example.com"
    >Go to the shop</a
  >
  and order some.
</p>
\`\`\`

## Description

Adding the custom attribute \`esds-text-link\` to an \`<a>\` element, applies the \`esds-text-link\` styles to this element.

> [!NOTE]
> The \`<a>\` element may be used as any other \`<a>\` element.

## Demo
`})))()}var m;function h(){return(h=e((()=>{m=`[esds-text-link]{color:var(--esds-text-link-content-color-default);text-decoration:none;display:inline}[esds-text-link]:focus-visible{outline:var(--esds-focus-border-width) solid var(--esds-focus-border-color);outline-offset:var(--esds-focus-border-offset);border-radius:var(--esds-focus-border-radius)}[esds-text-link]:hover,[esds-text-link]:active{text-decoration:underline}[esds-text-link]:hover{color:color-mix(in srgb, rgb(from var(--esds-color-state-hover-strong) r g b/100%) calc(var(--esds-color-state-hover-strong-a) * 100%), rgb(from var(--esds-text-link-content-color-default) r g b/100%) calc(var(--esds-text-link-content-color-default-a) * (1 - var(--esds-color-state-hover-strong-a)) * 100%))}[esds-text-link]:active{color:color-mix(in srgb, rgb(from var(--esds-color-state-pressed-strong) r g b/100%) calc(var(--esds-color-state-pressed-strong-a) * 100%), rgb(from var(--esds-text-link-content-color-default) r g b/100%) calc(var(--esds-text-link-content-color-default-a) * (1 - var(--esds-color-state-pressed-strong-a)) * 100%))}[esds-text-link]:visited{color:var(--esds-text-link-content-color-visited)}[esds-text-link]:visited:hover{color:color-mix(in srgb, rgb(from var(--esds-color-state-hover-medium) r g b/100%) calc(var(--esds-color-state-hover-medium-a) * 100%), rgb(from var(--esds-text-link-content-color-visited) r g b/100%) calc(var(--esds-text-link-content-color-visited-a) * (1 - var(--esds-color-state-hover-medium-a)) * 100%))}[esds-text-link]:visited:active{color:color-mix(in srgb, rgb(from var(--esds-color-state-pressed-medium) r g b/100%) calc(var(--esds-color-state-pressed-medium-a) * 100%), rgb(from var(--esds-text-link-content-color-visited) r g b/100%) calc(var(--esds-text-link-content-color-visited-a) * (1 - var(--esds-color-state-pressed-medium-a)) * 100%))}[esds-text-link][underline]{text-decoration:underline}[esds-text-link][underline]:hover,[esds-text-link][underline]:active{-webkit-text-decoration:initial;text-decoration:initial}`})))()}var g,_;function v(){return(v=e((()=>{s(),a(),h(),g=d.parse(m),_=class e extends o{static define({registry:t=l.root}={}){t.defineOptionally(`esds-text-link`,e)}#e;constructor(e){if(e.ownerElement?.tagName!==`A`)throw Error(`esds-text-link attribute can only be used on <a> elements`);super(e)}connectedCallback(){this.#e=g.injectFrom(this.ownerElement)}disconnectedCallback(){this.#e?.(),this.#e=void 0}}})))()}var y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{r(),n(),u(),a(),p(),v(),i.define(),y=c(e=>{_.define({registry:l.of(e.ownerDocument)})}),b={title:`Components/Text Link`,component:`esds-text-link`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:f}}}},x={args:{content:`Text link`,href:`https://infomaniak.com`},argTypes:{content:{table:{category:`Demo inputs`}},href:{table:{category:`attributes`}}},render:e=>t`<a
      ${y}
      esds-text-link
      href="${e.href}"
      >${e.content}</a
    >`},S={args:{content:`Opens in new tab`,href:`https://infomaniak.com`,target:`_blank`,rel:`noopener noreferrer nofollow`},argTypes:{content:{table:{category:`Demo inputs`}},href:{table:{category:`attributes`}},target:{table:{category:`attributes`}},rel:{table:{category:`attributes`}}},render:e=>t`
    <a
      ${y}
      esds-text-link
      href="${e.href}"
      target="${e.target}"
      rel="${e.rel}"
      >${e.content}</a
    >
  `},C={args:{content:`Download file`,href:`/some-file.pdf`,download:`my-file.pdf`},argTypes:{content:{table:{category:`Demo inputs`}},href:{table:{category:`attributes`}},download:{table:{category:`attributes`}}},render:e=>t`
    <a
      ${y}
      esds-text-link
      href="${e.href}"
      download="${e.download}"
    >
      ${e.content}
    </a>
  `},w={args:{content:`Infomaniak`},argTypes:{content:{table:{category:`Demo inputs`}}},render:e=>t`
    <a
      ${y}
      esds-text-link
      href="https://infomaniak.com"
      target="_blank"
    >
      ${e.content}
      <esds-icon
        name="esds:square-arrow-out-up-right"
        inline
      ></esds-icon>
    </a>
  `},T={args:{content:`Link with underline`,href:`https://infomaniak.com`},argTypes:{content:{table:{category:`Demo inputs`}},href:{table:{category:`attributes`}}},parameters:{docs:{description:{story:`Add the **underline** attribute to add an _underline_ effect on the link.`}}},render:e=>t`
    <a
      ${y}
      esds-text-link
      underline
      href="${e.href}"
    >
      ${e.content}
    </a>
  `},E=[`Default`,`External`,`Download`,`WithIcon`,`Underline`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'Text link',
    href: 'https://infomaniak.com',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
  },
  render: (args) =>
    html\`<a
      \${defineEsdsLinkAttr}
      esds-text-link
      href="\${args.href}"
      >\${args.content}</a
    >\`,
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'Opens in new tab',
    href: 'https://infomaniak.com',
    target: '_blank',
    rel: 'noopener noreferrer nofollow',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
    target: { table: { category: 'attributes' } },
    rel: { table: { category: 'attributes' } },
  },
  render: (args) => html\`
    <a
      \${defineEsdsLinkAttr}
      esds-text-link
      href="\${args.href}"
      target="\${args.target}"
      rel="\${args.rel}"
      >\${args.content}</a
    >
  \`,
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'Download file',
    href: '/some-file.pdf',
    download: 'my-file.pdf',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
    download: { table: { category: 'attributes' } },
  },
  render: (args) => html\`
    <a
      \${defineEsdsLinkAttr}
      esds-text-link
      href="\${args.href}"
      download="\${args.download}"
    >
      \${args.content}
    </a>
  \`,
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'Infomaniak',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
  },
  render: (args) => html\`
    <a
      \${defineEsdsLinkAttr}
      esds-text-link
      href="https://infomaniak.com"
      target="_blank"
    >
      \${args.content}
      <esds-icon
        name="esds:square-arrow-out-up-right"
        inline
      ></esds-icon>
    </a>
  \`,
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'Link with underline',
    href: 'https://infomaniak.com',
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    href: { table: { category: 'attributes' } },
  },
  parameters: {
    docs: {
      description: {
        story: 'Add the **underline** attribute to add an _underline_ effect on the link.',
      },
    },
  },
  render: (args) => html\`
    <a
      \${defineEsdsLinkAttr}
      esds-text-link
      underline
      href="\${args.href}"
    >
      \${args.content}
    </a>
  \`,
}`,...T.parameters?.docs?.source}}}})))()}D();export{x as Default,C as Download,S as External,T as Underline,w as WithIcon,E as __namedExportsOrder,b as default};