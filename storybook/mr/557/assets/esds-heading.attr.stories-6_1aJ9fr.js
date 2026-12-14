import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{a as r,i,n as a,o,r as s,s as c,t as l}from"./injectable-style-sheet-Ckfx3tlL.js";var u;function d(){return(d=e((()=>{u=`## Usage

Import and register the custom attribute \`esds-heading\`:

\`\`\`ts
import { EsdsHeadingAttr } from '@infomaniak-design-system/components';

EsdsHeadingAttr.define();
\`\`\`

\`\`\`html
<h3 esds-heading="md">Heading</h3>
\`\`\`

## Description

A custom attribute for styling headings (h1..h6) while preserving native semantics.

Use the \`<strong>\` element to emphasize text within a heading text element, or use the \`emphasized\` attribute on the \`esds-heading\` attribute to apply emphasized styles to the text.

## Demo
`})))()}var f;function p(){return(p=e((()=>{f=`[esds-heading]{font:var(--esds-heading-md-font-base)}[esds-heading=xs]{font:var(--esds-heading-xs-font-base)}[esds-heading=xs][emphasized],[esds-heading=xs] strong{font:var(--esds-heading-xs-font-emphasized)}[esds-heading=sm]{font:var(--esds-heading-sm-font-base)}[esds-heading=sm][emphasized],[esds-heading=sm] strong{font:var(--esds-heading-sm-font-emphasized)}[esds-heading=md]{font:var(--esds-heading-md-font-base)}[esds-heading=md][emphasized],[esds-heading=md] strong{font:var(--esds-heading-md-font-emphasized)}[esds-heading=lg]{font:var(--esds-heading-lg-font-base)}[esds-heading=lg][emphasized],[esds-heading=lg] strong{font:var(--esds-heading-lg-font-emphasized)}[esds-heading=xl]{font:var(--esds-heading-xl-font-base)}[esds-heading=xl][emphasized],[esds-heading=xl] strong{font:var(--esds-heading-xl-font-emphasized)}[esds-heading="2xl"]{font:var(--esds-heading-2xl-font-base)}[esds-heading="2xl"][emphasized],[esds-heading="2xl"] strong{font:var(--esds-heading-2xl-font-emphasized)}:is(h1,h2,h3,h4,h5,h6)[esds-heading]{margin-block:var(--esds-heading-margin-block,0);margin-inline:var(--esds-heading-margin-inline,0)}`})))()}var m,h;function g(){return(g=e((()=>{a(),r(),p(),m=l.parse(f),h=class e extends i{static define({registry:t=s.root}={}){t.defineOptionally(`esds-heading`,e)}#e;connectedCallback(){this.#e=m.injectFrom(this.ownerElement)}disconnectedCallback(){this.#e?.(),this.#e=void 0}}})))()}var _,v,y,b,x,S,C;function w(){return(w=e((()=>{n(),c(),r(),d(),g(),_=o(e=>{h.define({registry:s.of(e.ownerDocument)})}),v={title:`Components/Heading`,component:`esds-heading`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:u}}}},y=[`xs`,`sm`,`md`,`lg`,`xl`,`2xl`],b={args:{content:`This is a heading example`,size:`md`,emphasized:!1},argTypes:{content:{table:{category:`Demo inputs`}},size:{control:`select`,options:y,table:{category:`attributes`}},emphasized:{control:`boolean`,table:{category:`attributes`}}},render:e=>t`<h1
      ${_}
      esds-heading="${e.size}"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </h1>`},x={args:{size:`md`},argTypes:{size:{control:`select`,options:y,table:{category:`attributes`}}},render:e=>t`<h1
      ${_}
      esds-heading="${e.size}"
    >
      This is a heading example <strong>with strong content</strong>
    </h1>`},S={args:{content:`This is a heading example`,emphasized:!1},argTypes:{content:{table:{category:`Demo inputs`}},emphasized:{control:`boolean`,table:{category:`attributes`}}},render:e=>t`
    <h1
      ${_}
      esds-heading="2xl"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </h1>
    <h2
      ${_}
      esds-heading="xl"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </h2>
    <h3
      ${_}
      esds-heading="lg"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </h3>
    <h4
      ${_}
      esds-heading="md"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </h4>
    <h5
      ${_}
      esds-heading="sm"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </h5>
    <h6
      ${_}
      esds-heading="xs"
      ?emphasized="${e.emphasized}"
    >
      ${e.content}
    </h6>
  `},C=[`Default`,`WithStrongContent`,`AllSizes`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'This is a heading example',
    size: 'md',
    emphasized: false,
  },
  argTypes: {
    content: { table: { category: 'Demo inputs' } },
    size: {
      control: 'select',
      options: HEADER_SIZES,
      table: { category: 'attributes' },
    },
    emphasized: {
      control: 'boolean',
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html\`<h1
      \${defineEsdsHeadingAttr}
      esds-heading="\${args.size}"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </h1>\`,
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: HEADER_SIZES,
      table: { category: 'attributes' },
    },
  },
  render: (args) =>
    html\`<h1
      \${defineEsdsHeadingAttr}
      esds-heading="\${args.size}"
    >
      This is a heading example <strong>with strong content</strong>
    </h1>\`,
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    content: 'This is a heading example',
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
    <h1
      \${defineEsdsHeadingAttr}
      esds-heading="2xl"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </h1>
    <h2
      \${defineEsdsHeadingAttr}
      esds-heading="xl"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </h2>
    <h3
      \${defineEsdsHeadingAttr}
      esds-heading="lg"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </h3>
    <h4
      \${defineEsdsHeadingAttr}
      esds-heading="md"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </h4>
    <h5
      \${defineEsdsHeadingAttr}
      esds-heading="sm"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </h5>
    <h6
      \${defineEsdsHeadingAttr}
      esds-heading="xs"
      ?emphasized="\${args.emphasized}"
    >
      \${args.content}
    </h6>
  \`,
}`,...S.parameters?.docs?.source}}}})))()}w();export{S as AllSizes,b as Default,x as WithStrongContent,C as __namedExportsOrder,v as default};