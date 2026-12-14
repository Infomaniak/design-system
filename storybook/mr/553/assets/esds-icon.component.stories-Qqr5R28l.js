import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{o as t,t as n}from"./lit-DZSnLvXO.js";import{c as r,f as i,o as a,p as o,s}from"./iframe-B-4IEUht.js";import{n as c,t as l}from"./iconify-api-CHV2Jb6E.js";var u;function d(){return(d=e((()=>{u=`## Setup

Import and register the icon component in your application's entry file (e.g., \`main.ts\` or \`index.ts\`):

\`\`\`ts
import { EsdsIconComponent } from '@infomaniak-design-system/components';

EsdsIconComponent.define();
\`\`\`

> **Important:** \`define()\` must be called before any component renders \`<esds-icon>\`.

## Usage

The icon inherits its size based on the **local** \`font-size\`.
It is by default \`inline-block\` making it suitable to integrate into \`flex\` container.

\`\`\`html
<esds-icon
  name="esds:headset"
  style="font-size: var(--esds-icon-size-md); /* or let it be inherited from a parent element */"
></esds-icon>
\`\`\`

### Tailwind

You may set the icon size using the tailwind \`text-icon-{size}\` class:

\`\`\`html
<esds-icon
  name="esds:headset"
  class="text-icon-md"
></esds-icon>
\`\`\`

## Configuration (Optional)

If you need custom icon resources (e.g., a specific icon server), set the \`InjectionContext\`:

By default, the component fetches icons from the production server \`https://iconify.infomaniak.com\`. The configuration below is only required to target the preprod server or a custom one.

\`\`\`ts
import { ICONIFY_API, InjectionContext, IconifyApi } from '@infomaniak-design-system/components';

InjectionContext.root = new InjectionContext([
  ICONIFY_API.define(
    new IconifyApi({
      resources: ['https://iconify.preprod.dev.infomaniak.ch'],
    }),
  ),
]);
\`\`\`

> \`InjectionContext\` is only required when the default icon resources are insufficient.

## Content Security Policy (Optional)

Most Infomaniak applications enforce a strict Content Security Policy (CSP). Since icons are fetched at runtime, add the API host to the \`connect-src\` directive:

\`\`\`txt
connect-src 'self' https://iconify.infomaniak.com;
\`\`\`

If your application uses the shared \`docker/default.conf\` template, add the host to the \`$CSP_CONNECT\` variable.

> If you configured a custom icon resource (see Configuration above), allow its host instead of the default one.

## Demo
`})))()}var f,p,m,h,g;function _(){return(_=e((()=>{r(),i(),n(),c(),d(),a.define(),f={title:`Components/Icon`,component:`esds-icon`,tags:[`autodocs`,`vr-test`],parameters:{docs:{description:{component:u}}}},p={args:{name:`esds:headset`}},m={parameters:{docs:{description:{story:"Add the `inline` attribute so the icon aligns with the surrounding text flow, e.g. inside a link."}}},args:{name:`esds:square-arrow-out-up-right`},render:e=>t`
    <a href="#">
      Follow this link
      <esds-icon
        name="${e.name}"
        inline
      ></esds-icon>
    </a>
  `},h={args:{name:`esds:bug`},decorators:[e=>{let n=new o([s.define(new l({resources:[`https://iconify.preprod.dev.infomaniak.ch`]}))]);return t`
        <div data-inject="${n.id}">
          ${e()}
          <!-- NOTE: data-inject can be set directly on the component itself -->
        </div>
      `}]},g=[`Default`,`Inline`,`Preprod`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'esds:headset',
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story:
          'Add the \`inline\` attribute so the icon aligns with the surrounding text flow, e.g. inside a link.',
      },
    },
  },
  args: {
    name: 'esds:square-arrow-out-up-right',
  },
  render: (args) => html\`
    <a href="#">
      Follow this link
      <esds-icon
        name="\${args.name}"
        inline
      ></esds-icon>
    </a>
  \`,
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'esds:bug',
  },
  decorators: [
    (Story: PartialStoryFn) => {
      const ctx = new InjectionContext([
        ICONIFY_API.define(
          new IconifyApi({
            resources: ['https://iconify.preprod.dev.infomaniak.ch'],
          }),
        ),
      ]);
      return html\`
        <div data-inject="\${ctx.id}">
          \${Story()}
          <!-- NOTE: data-inject can be set directly on the component itself -->
        </div>
      \`;
    },
  ],
}`,...h.parameters?.docs?.source}}}})))()}_();export{p as Default,m as Inline,h as Preprod,g as __namedExportsOrder,f as default};