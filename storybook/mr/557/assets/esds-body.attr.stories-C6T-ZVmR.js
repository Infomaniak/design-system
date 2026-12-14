import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{a as r,i,n as a,o,r as s,s as c,t as l}from"./injectable-style-sheet-Ckfx3tlL.js";var u;function d(){return(d=e((()=>{u=`## Usage

Import and register the custom attribute \`esds-body\`:

\`\`\`ts
import { EsdsBodyAttr } from '@infomaniak-design-system/components';

EsdsBodyAttr.define();
\`\`\`

\`\`\`html
<p esds-body="md">Body</p>
\`\`\`

## Description

A custom attribute for applying body text styles to elements while preserving native semantics.

Use the \`<strong>\` element to emphasize text within a body text element, or use the \`emphasized\` attribute on the \`esds-body\` attribute to apply emphasized styles to the text.

## Demo
`})))()}var f;function p(){return(p=e((()=>{f=`[esds-body]{font:var(--esds-body-md-font-base)}[esds-body=xs]{font:var(--esds-body-xs-font-base)}[esds-body=xs][emphasized],[esds-body=xs] strong{font:var(--esds-body-xs-font-emphasized)}[esds-body=sm]{font:var(--esds-body-sm-font-base)}[esds-body=sm][emphasized],[esds-body=sm] strong{font:var(--esds-body-sm-font-emphasized)}[esds-body=md]{font:var(--esds-body-md-font-base)}[esds-body=md][emphasized],[esds-body=md] strong{font:var(--esds-body-md-font-emphasized)}[esds-body=lg]{font:var(--esds-body-lg-font-base)}[esds-body=lg][emphasized],[esds-body=lg] strong{font:var(--esds-body-lg-font-emphasized)}p[esds-body]{margin-block:var(--esds-body-margin-block,0);margin-inline:var(--esds-body-margin-inline,0)}`})))()}var m,h;function g(){return(g=e((()=>{a(),r(),p(),m=l.parse(f),h=class e extends i{static define({registry:t=s.root}={}){t.defineOptionally(`esds-body`,e)}#e;connectedCallback(){this.#e=m.injectFrom(this.ownerElement)}disconnectedCallback(){this.#e?.(),this.#e=void 0}}})))()}var _,v,y,b,x,S,C;function w(){return(w=e((()=>{n(),c(),r(),d(),g(),_=o(e=>{h.define({registry:s.of(e.ownerDocument)})}),v={title:`Components/Body`,component:`esds-body`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:u}}}},y=[`xs`,`sm`,`md`,`lg`],b={args:{content:`This is a body example`,size:`md`,emphasized:!1},argTypes:{content:{table:{category:`Demo inputs`}},size:{control:`select`,options:y,table:{category:`attributes`}},emphasized:{control:`boolean`,table:{category:`attributes`}}},render:e=>t`<p
      ${_}
      esds-body="${e.size}"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </p>`},x={args:{size:`md`},argTypes:{size:{control:`select`,options:y,table:{category:`attributes`}}},render:e=>t`<p
      ${_}
      esds-body="${e.size}"
    >
      This is a body example <strong>with strong content</strong>
    </p>`},S={args:{content:`This is a body example`,emphasized:!1},argTypes:{content:{table:{category:`Demo inputs`}},emphasized:{control:`boolean`,table:{category:`attributes`}}},render:e=>t`
    ${y.map(n=>t`<p
        ${_}
        esds-body="${n}"
        ?emphasized="${e.emphasized}"
      >
        ${e.content}
      </p>`)}
  `},C=[`Default`,`WithStrongContent`,`AllSizes`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'This is a body example',
    size: 'md',
    emphasized: false,
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    size: {
      control: 'select',
      options: BODY_SIZES,
      table: { category: 'attributes' },
    },
    emphasized: {
      control: 'boolean',
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html\`<p
      \${defineEsdsBodyAttr}
      esds-body="\${args.size}"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </p>\`,
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: BODY_SIZES,
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html\`<p
      \${defineEsdsBodyAttr}
      esds-body="\${args.size}"
    >
      This is a body example <strong>with strong content</strong>
    </p>\`,
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'This is a body example',
    emphasized: false,
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    emphasized: {
      control: 'boolean',
      table: { category: 'attributes' },
    },
  },
  render: (args) => html\`
    \${BODY_SIZES.map((size) => {
      return html\`<p
        \${defineEsdsBodyAttr}
        esds-body="\${size}"
        ?emphasized="\${args.emphasized}"
      >
        \${args.content}
      </p>\`;
    })}
  \`,
}`,...S.parameters?.docs?.source}}}})))()}w();export{S as AllSizes,b as Default,x as WithStrongContent,C as __namedExportsOrder,v as default};