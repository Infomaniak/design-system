import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{l as t,s as n}from"./blocks-hUvJAagp.js";import{a as r}from"./chunk-W22LQPXL-DAacIxBz.js";import{i,r as a}from"./react-DITjJg24.js";function o(e){let t={a:`a`,code:`code`,h1:`h1`,h2:`h2`,h3:`h3`,hr:`hr`,li:`li`,p:`p`,strong:`strong`,ul:`ul`,...i(),...e.components};return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(n,{title:`Designers Guide/Figma Plugins`}),`
`,(0,c.jsx)(t.h1,{id:`figma-plugins`,children:`Figma plugins`}),`
`,(0,c.jsxs)(t.p,{children:[`Infomaniak's design system Figma plugins are distributed as zip files built automatically by CI on
every merge to `,(0,c.jsx)(t.code,{children:`develop`}),`. They are installed locally in Figma Desktop as development plugins and
are not published to the Figma Community.`]}),`
`,(0,c.jsxs)(t.ul,{children:[`
`,(0,c.jsxs)(t.li,{children:[(0,c.jsx)(t.strong,{children:`ESDS icons`}),` — generates the designer (16, 20, 24, 32, 40 px) and dev (24 px) versions of a 24×24px system icon.`]}),`
`]}),`
`,(0,c.jsx)(t.hr,{}),`
`,(0,c.jsx)(t.h2,{id:`esds-icons`,children:`ESDS icons`}),`
`,(0,c.jsxs)(t.p,{children:[`The `,(0,c.jsx)(t.strong,{children:`ESDS icons`}),` plugin generates, from a 24×24px system icon (Component, ComponentSet, or a Frame
inserted by the Lucide plugin):`]}),`
`,(0,c.jsxs)(t.ul,{children:[`
`,(0,c.jsxs)(t.li,{children:[`the `,(0,c.jsx)(t.strong,{children:`designer version`}),`: an `,(0,c.jsx)(t.code,{children:`esds/icon/<name>`}),` ComponentSet with all sizes (16, 20, 24, 32,
40 px), Outline and/or Filled;`]}),`
`,(0,c.jsxs)(t.li,{children:[`the `,(0,c.jsx)(t.strong,{children:`dev version`}),`: 24px components `,(0,c.jsx)(t.code,{children:`esds/icon/<name>`}),` and `,(0,c.jsx)(t.code,{children:`esds/icon/<name>-filled`}),` with
editable strokes.`]}),`
`]}),`
`,(0,c.jsx)(t.p,{children:`It suggests a name following the icon naming convention and 10 to 12 tags for the description,
both editable before generating. Filled versions are derived automatically from the outline when
the source has no Filled variant. The source icon is never modified.`}),`
`,(0,c.jsxs)(t.p,{children:[`The plugin is distributed as a zip file built automatically by CI on every merge to `,(0,c.jsx)(t.code,{children:`develop`}),` —
install it locally in Figma Desktop as a development plugin.`]}),`
`,(0,c.jsx)(t.h3,{id:`1-download-the-plugin`,children:`1. Download the plugin`}),`
`,(0,c.jsxs)(t.p,{children:[`Open the
`,(0,c.jsx)(t.a,{href:`https://github.com/Infomaniak/design-system/releases?q=figma-plugin-icons`,rel:`nofollow`,children:`plugin releases page`}),`
and download the `,(0,c.jsx)(t.code,{children:`esds-icons.zip`}),` asset of the newest release.`]}),`
`,(0,c.jsx)(t.h3,{id:`2-install-it-in-figma`,children:`2. Install it in Figma`}),`
`,(0,c.jsxs)(t.p,{children:[`Unzip the archive, then in Figma Desktop: `,(0,c.jsx)(t.strong,{children:`Plugins → Development → Import plugin from
manifest…`}),` and select the unzipped `,(0,c.jsx)(t.code,{children:`esds-icons/manifest.json`}),`.`]}),`
`,(0,c.jsxs)(t.p,{children:[`The plugin appears under `,(0,c.jsx)(t.strong,{children:`Plugins → Development → ESDS icons`}),`. To generate the icon variants, follow the steps in the `,(0,c.jsx)(t.a,{href:`./?path=/docs/icons-icon-contribution--docs#3-generate-the-icons-with-the-esds-icons-plugin`,children:`icon contribution guide`}),`.`]}),`
`,(0,c.jsx)(t.h3,{id:`update-the-plugin`,children:`Update the plugin`}),`
`,(0,c.jsxs)(t.p,{children:[`Download the latest zip, unzip it over the previous folder and reload the plugin in Figma
(`,(0,c.jsx)(t.strong,{children:`Plugins → Development → ESDS icons → Reload`}),`).`]})]})}function s(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,c.jsx)(t,{...e,children:(0,c.jsx)(o,{...e})}):o(e)}var c;function l(){return(l=e((()=>{c=r(),a(),t()})))()}l();export{s as default};