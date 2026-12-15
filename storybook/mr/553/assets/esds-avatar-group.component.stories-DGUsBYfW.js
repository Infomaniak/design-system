import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{m as t,n,o as r,t as i}from"./lit-DZSnLvXO.js";import{o as a,r as o,t as s}from"./define-component-C5daj-c8.js";import{r as c,t as l}from"./if-defined-B6wS-sCv.js";import{a as u,i as d,n as f,o as p,r as m,t as h}from"./esds-avatar.component-rvm9BidD.js";var g;function _(){return(_=e((()=>{g=`[Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2854-425&t=utLUqVyj1askiodz-0)

## Usage

Import and register the custom element \`esds-avatar-group\`:

\`\`\`ts
import { EsdsAvatarGroupComponent } from '@infomaniak-design-system/components';

EsdsAvatarGroupComponent.define();
\`\`\`

\`\`\`html
<esds-avatar-group>
  <esds-avatar initials="AB"></esds-avatar>
  <esds-avatar initials="CD"></esds-avatar>
  <esds-avatar initials="EF"></esds-avatar>
</esds-avatar-group>
\`\`\`

## Description

Groups many avatars.

### Styles

You may apply [the same styles](./?path=/docs/components-avatar--docs#styles) as the avatar component.

#### Example:

\`\`\`html
<esds-avatar-group
  data-esds-avatar-size="extra-large"
  shape="square"
>
  <esds-avatar initials="AB"></esds-avatar>
  <esds-avatar initials="CD"></esds-avatar>
  <esds-avatar initials="EF"></esds-avatar>
</esds-avatar-group>
\`\`\`

## Demo
`})))()}var v;function y(){return(y=e((()=>{v=`:host{box-sizing:border-box;justify-content:center;align-items:center;display:inline-flex}:host ::slotted(esds-avatar:not(:first-child)){margin-inline-start:var(--esds-avatar-group-gap)}:host([shape=square]) ::slotted(esds-avatar){border-radius:var(--esds-avatar-border-radius-square)}`})))()}var b;function x(){return(x=e((()=>{o(),i(),y(),b=class extends a(n){static define(){s(`esds-avatar-group`,this)}static styles=t(v);render(){return r`<slot></slot>`}}})))()}var S,C,w,T;function E(){return(E=e((()=>{i(),l(),p(),f(),_(),x(),b.define(),h.define(),S={title:`Components/Avatar/Avatar Group`,component:`esds-avatar-group`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:g}}},args:{shape:`circle`,"data-esds-avatar-size":`extra-large`,count:4},argTypes:{shape:{control:`select`,options:m},"data-esds-avatar-size":{control:`select`,options:d,table:{category:`attributes`}},count:{control:`number`,table:{category:`Demo inputs`}}}},C=[{image:u},{initials:`IK`},{image:`https://github.com/lifaon74.png`},{icon:`esds:calendar-user`},{image:`https://github.com/vjo.png`},{image:`data:image/png,broken`}],w={render:e=>r`<esds-avatar-group
      data-esds-avatar-size=${c(e[`data-esds-avatar-size`])}
      shape="${c(e.shape)}"
    >
      ${C.slice(0,e.count).map(e=>r`
          <esds-avatar
            image="${c(e.image)}"
            icon="${c(e.icon)}"
            initials="${c(e.initials)}"
          ></esds-avatar>
        `)}
    </esds-avatar-group>`},T=[`Default`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  render: (args) =>
    html\`<esds-avatar-group
      data-esds-avatar-size=\${ifDefined(args['data-esds-avatar-size'])}
      shape="\${ifDefined(args.shape)}"
    >
      \${AVATAR_STORY_PEOPLE.slice(0, args.count).map(
        (person) => html\`
          <esds-avatar
            image="\${ifDefined(person.image)}"
            icon="\${ifDefined(person.icon)}"
            initials="\${ifDefined(person.initials)}"
          ></esds-avatar>
        \`,
      )}
    </esds-avatar-group>\`,
}`,...w.parameters?.docs?.source}}}})))()}E();export{w as Default,T as __namedExportsOrder,S as default};