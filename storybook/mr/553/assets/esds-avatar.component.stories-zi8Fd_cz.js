import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{r,t as i}from"./if-defined-B6wS-sCv.js";import{a,i as o,n as s,o as c,r as l,t as u}from"./esds-avatar.component-rvm9BidD.js";var d;function f(){return(f=e((()=>{d=`[Figma ↗](https://www.figma.com/design/OgklXBGhUgpzlYPnVusMpw/Edelweiss---Token-Core?node-id=2854-2&p=f&t=utLUqVyj1askiodz-0)

## Usage

Import and register the custom element \`esds-avatar\`:

\`\`\`ts
import { EsdsAvatarComponent } from '@infomaniak-design-system/components';

EsdsAvatarComponent.define();
\`\`\`

\`\`\`html
<esds-avatar initials="AB"></esds-avatar>
\`\`\`

## Description

Represents an avatar.

### Image fallback

While the image is loading, or if it fails to load, the avatar displays a fallback content instead, in this order:

1. the \`initials\`, if provided;
2. otherwise the \`icon\`, if provided;
3. otherwise a default \`esds:user\` icon.

The image loading state is reflected on the host as the \`data-image-state\` attribute (\`loading\`, \`loaded\` or \`error\`); the attribute is absent when no image is provided:

\`\`\`html
<esds-avatar
  image="avatar.png"
  data-image-state="loaded"
></esds-avatar>
\`\`\`

### Styles

#### Sizes

List of all available avatar sizes:

- \`extra-large\` (default): extra-large avatar (48px)
- \`large\`: large avatar (40px)
- \`medium\`: medium avatar (32px)
- \`small\`: small avatar (24px)

##### Import

To import all avatar sizes:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/avatar-size/all.attr.css';
\`\`\`

Or individually:

\`\`\`css
@import '@infomaniak-design-system/tokens/css/modifiers/avatar-size/[size].attr.css';
/* example: @import '@infomaniak-design-system/tokens/css/modifiers/avatar-size/large.attr.css'; */
\`\`\`

##### Apply

Add the attribute \`data-esds-avatar-size="[size]"\` to apply an avatar size:

\`\`\`html
<esds-avatar
  data-esds-avatar-size="extra-large"
  initials="AB"
></esds-avatar>
\`\`\`

## Demo
`})))()}var p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),i(),f(),c(),s(),u.define(),p={title:`Components/Avatar`,component:`esds-avatar`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:d}}},args:{shape:`circle`,"data-esds-avatar-size":`extra-large`},argTypes:{shape:{control:`select`,options:l},"data-esds-avatar-size":{control:`select`,options:o,table:{category:`attributes`}}}},m={args:{image:a},render:e=>t`<esds-avatar
      data-esds-avatar-size=${r(e[`data-esds-avatar-size`])}
      shape="${r(e.shape)}"
      image="${r(e.image)}"
      icon="${r(e.icon)}"
      initials="${r(e.initials)}"
    ></esds-avatar>`},h={render:e=>t`<esds-avatar
      data-esds-avatar-size=${r(e[`data-esds-avatar-size`])}
      shape="${r(e.shape)}"
      image="${a}"
    ></esds-avatar>`},g={render:e=>t`<esds-avatar
      data-esds-avatar-size=${r(e[`data-esds-avatar-size`])}
      shape="${r(e.shape)}"
      initials="AB"
    ></esds-avatar>`},_={render:e=>t`<esds-avatar
      data-esds-avatar-size=${r(e[`data-esds-avatar-size`])}
      shape="${r(e.shape)}"
      icon="esds:calendar-user"
    ></esds-avatar>`},v={render:e=>t`
    <style>
      .avatars-container {
        display: flex;
        align-items: center;
        justify-content: start;
        gap: 24px;
      }
    </style>
    <div class="avatars-container">
      <!-- the image fails to load, falling back to the initials -->
      <esds-avatar
        data-esds-avatar-size="${e[`data-esds-avatar-size`]}"
        shape="${r(e.shape)}"
        image="data:image/png;base64,aW52YWxpZA=="
        initials="AB"
      ></esds-avatar>
      <!-- the image fails to load, falling back to the icon -->
      <esds-avatar
        data-esds-avatar-size="${e[`data-esds-avatar-size`]}"
        shape="${r(e.shape)}"
        image="data:image/png;base64,aW52YWxpZA=="
        icon="esds:calendar-user"
      ></esds-avatar>
      <!-- the image fails to load, falling back to the default user icon -->
      <esds-avatar
        data-esds-avatar-size="${e[`data-esds-avatar-size`]}"
        shape="${r(e.shape)}"
        image="data:image/png;base64,aW52YWxpZA=="
      ></esds-avatar>
    </div>
  `},y={render:e=>t`
    <style>
      .avatars-container {
        display: flex;
        align-items: center;
        justify-content: start;
        gap: 24px;
      }
    </style>
    <div class="avatars-container">
      ${o.map(n=>t`
          <esds-avatar
            data-esds-avatar-size="${n}"
            shape="${r(e.shape)}"
            image="${r(e.image)}"
            icon="${r(e.icon)}"
            initials="${r(e.initials)}"
          ></esds-avatar>
        `)}
    </div>
  `},b=[`Default`,`WithImage`,`WithInitials`,`WithIcon`,`ImageFallback`,`AllSizes`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    image: AVATAR_STORY_IMAGE,
  },
  render: (args) =>
    html\`<esds-avatar
      data-esds-avatar-size=\${ifDefined(args['data-esds-avatar-size'])}
      shape="\${ifDefined(args.shape)}"
      image="\${ifDefined(args.image)}"
      icon="\${ifDefined(args.icon)}"
      initials="\${ifDefined(args.initials)}"
    ></esds-avatar>\`,
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: (args) =>
    html\`<esds-avatar
      data-esds-avatar-size=\${ifDefined(args['data-esds-avatar-size'])}
      shape="\${ifDefined(args.shape)}"
      image="\${AVATAR_STORY_IMAGE}"
    ></esds-avatar>\`,
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: (args) =>
    html\`<esds-avatar
      data-esds-avatar-size=\${ifDefined(args['data-esds-avatar-size'])}
      shape="\${ifDefined(args.shape)}"
      initials="AB"
    ></esds-avatar>\`,
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: (args) =>
    html\`<esds-avatar
      data-esds-avatar-size=\${ifDefined(args['data-esds-avatar-size'])}
      shape="\${ifDefined(args.shape)}"
      icon="esds:calendar-user"
    ></esds-avatar>\`,
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: (args) => html\`
    <style>
      .avatars-container {
        display: flex;
        align-items: center;
        justify-content: start;
        gap: 24px;
      }
    </style>
    <div class="avatars-container">
      <!-- the image fails to load, falling back to the initials -->
      <esds-avatar
        data-esds-avatar-size="\${args['data-esds-avatar-size']}"
        shape="\${ifDefined(args.shape)}"
        image="data:image/png;base64,aW52YWxpZA=="
        initials="AB"
      ></esds-avatar>
      <!-- the image fails to load, falling back to the icon -->
      <esds-avatar
        data-esds-avatar-size="\${args['data-esds-avatar-size']}"
        shape="\${ifDefined(args.shape)}"
        image="data:image/png;base64,aW52YWxpZA=="
        icon="esds:calendar-user"
      ></esds-avatar>
      <!-- the image fails to load, falling back to the default user icon -->
      <esds-avatar
        data-esds-avatar-size="\${args['data-esds-avatar-size']}"
        shape="\${ifDefined(args.shape)}"
        image="data:image/png;base64,aW52YWxpZA=="
      ></esds-avatar>
    </div>
  \`,
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: (args) => html\`
    <style>
      .avatars-container {
        display: flex;
        align-items: center;
        justify-content: start;
        gap: 24px;
      }
    </style>
    <div class="avatars-container">
      \${AVATAR_SIZES.map(
        (variant) => html\`
          <esds-avatar
            data-esds-avatar-size="\${variant}"
            shape="\${ifDefined(args.shape)}"
            image="\${ifDefined(args.image)}"
            icon="\${ifDefined(args.icon)}"
            initials="\${ifDefined(args.initials)}"
          ></esds-avatar>
        \`,
      )}
    </div>
  \`,
}`,...y.parameters?.docs?.source}}}})))()}x();export{y as AllSizes,m as Default,v as ImageFallback,_ as WithIcon,h as WithImage,g as WithInitials,b as __namedExportsOrder,p as default};