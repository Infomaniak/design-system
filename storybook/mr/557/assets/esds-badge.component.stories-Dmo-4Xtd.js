import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{m as t,n,o as r,t as i}from"./lit-DZSnLvXO.js";import{o as a,r as o,t as s}from"./define-component-C6A8IVYF.js";import{r as c,t as l}from"./if-defined-B6wS-sCv.js";var u;function d(){return(d=e((()=>{u=`- [Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2671-6&p=f&t=0Y9wp336CpvkcrCz-0)

## Usage

Import and register the custom element \`esds-badge\`:

\`\`\`ts
import { EsdsBadgeComponent } from '@infomaniak-design-system/components';

EsdsBadgeComponent.define();
\`\`\`

\`\`\`html
<esds-badge>3</esds-badge>
\`\`\`

## Description

Represents a badge. If no content is provided, the badge will be compacted as a small _dot_.

### Styles

#### Types

List of all available badge types:

- \`primary\` (default): primary style
- \`neutral\`: neutral style

##### Import

To import all badge types:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/badge-type/all.attr.css';
\`\`\`

Or individually:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/badge-type/[type].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/badge-type/primary.attr.css'; */
\`\`\`

##### Apply

Add the attribute \`data-esds-badge-type="[type]"\` to apply a badge type:

\`\`\`html
<esds-badge data-esds-badge-type="primary">3</esds-badge>
\`\`\`

## Demo
`})))()}var f;function p(){return(p=e((()=>{f=`:host{box-sizing:border-box;min-width:var(--esds-badge-size-content);height:var(--esds-badge-size-content);border-radius:var(--esds-badge-border-radius);padding-inline:var(--esds-badge-padding-inline);padding-block:var(--esds-badge-padding-block);font:var(--esds-badge-content-font);color:var(--esds-badge-content-color);background-color:var(--esds-badge-background-color);justify-content:center;align-items:center;display:inline-flex}:host slot{display:contents}:host(:empty){width:var(--esds-badge-size-dot);height:var(--esds-badge-size-dot);min-width:0;padding:0}`})))()}var m;function h(){return(h=e((()=>{o(),i(),p(),m=class extends a(n){static define(){s(`esds-badge`,this)}static styles=t(f);connectedCallback(){super.connectedCallback(),this.hasAttribute(`role`)||this.setAttribute(`role`,`status`)}render(){return r`<slot></slot>`}}})))()}var g,_,v,y;function b(){return(b=e((()=>{i(),l(),d(),h(),m.define(),g={title:`Components/Badge`,component:`esds-badge`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:u}}},args:{badgeType:`primary`},argTypes:{badgeType:{control:`select`,options:[`primary`,`neutral`],table:{category:`attributes`}}}},_={args:{"default-slot":`3`},render:e=>r`<esds-badge data-esds-badge-type=${c(e.badgeType)}
      >${e[`default-slot`]}</esds-badge
    >`},v={render:e=>r`<esds-badge data-esds-badge-type=${c(e.badgeType)}></esds-badge>`},y=[`Default`,`Empty`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    'default-slot': '3',
  },
  render: (args) =>
    html\`<esds-badge data-esds-badge-type=\${ifDefined(args.badgeType)}
      >\${args['default-slot']}</esds-badge
    >\`,
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: (args) =>
    html\`<esds-badge data-esds-badge-type=\${ifDefined(args.badgeType)}></esds-badge>\`,
}`,...v.parameters?.docs?.source}}}})))()}b();export{_ as Default,v as Empty,y as __namedExportsOrder,g as default};