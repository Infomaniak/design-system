import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{l as t,s as n}from"./blocks-hUvJAagp.js";import{a as r}from"./chunk-W22LQPXL-DAacIxBz.js";import{i,r as a}from"./react-DITjJg24.js";function o(e){let t={a:`a`,code:`code`,h1:`h1`,h2:`h2`,h3:`h3`,h4:`h4`,h5:`h5`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,ul:`ul`,...i(),...e.components};return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(n,{title:`Typography/Getting Started`}),`
`,(0,c.jsx)(t.h1,{id:`typography---getting-started`,children:`Typography - Getting Started`}),`
`,(0,c.jsx)(t.p,{children:`This page describes the typography basics of the design system.`}),`
`,(0,c.jsx)(t.h2,{id:`available-fonts`,children:`Available fonts`}),`
`,(0,c.jsxs)(t.ul,{children:[`
`,(0,c.jsxs)(t.li,{children:[(0,c.jsx)(t.a,{href:`./?path=/docs/typography-infomaniak-sans--docs`,children:(0,c.jsx)(t.strong,{children:`Infomaniak Sans`})}),`: `,(0,c.jsx)(t.code,{children:`infomaniak-sans`})]}),`
`,(0,c.jsxs)(t.li,{children:[(0,c.jsx)(t.a,{href:`./?path=/docs/typography-infomaniak-mono--docs`,children:(0,c.jsx)(t.strong,{children:`Infomaniak Mono`})}),`: `,(0,c.jsx)(t.code,{children:`infomaniak-mono`})]}),`
`]}),`
`,(0,c.jsx)(t.h2,{id:`usage`,children:`Usage`}),`
`,(0,c.jsxs)(t.p,{children:[`The fonts are distributed by our S3 server: `,(0,c.jsx)(t.code,{children:`https://fonts.storage.infomaniak.com/design-system/latest/{font-name}.min.css`}),`.`]}),`
`,(0,c.jsxs)(t.p,{children:[`Where `,(0,c.jsx)(t.code,{children:`{font-name}`}),` is the name of the font you want to use: `,(0,c.jsx)(t.code,{children:`infomaniak-sans`}),` or `,(0,c.jsx)(t.code,{children:`infomaniak-mono`}),`.`]}),`
`,(0,c.jsx)(t.h3,{id:`html`,children:`HTML`}),`
`,(0,c.jsx)(t.pre,{children:(0,c.jsx)(t.code,{className:`language-html`,children:`<link
  rel="preconnect"
  href="https://fonts.storage.infomaniak.com"
  crossorigin
/>
<link
  rel="stylesheet"
  href="https://fonts.storage.infomaniak.com/design-system/latest/{font-name}.min.css"
/>
`})}),`
`,(0,c.jsx)(t.h3,{id:`css`,children:`CSS`}),`
`,(0,c.jsx)(t.pre,{children:(0,c.jsx)(t.code,{className:`language-css`,children:`@import 'https://fonts.storage.infomaniak.com/design-system/latest/{font-name}.min.css';
`})}),`
`,(0,c.jsx)(t.h3,{id:`install-the-fonts-locally`,children:`Install the fonts locally`}),`
`,(0,c.jsx)(t.p,{children:`Installing the fonts locally is useful for designers who work on Figma files.`}),`
`,(0,c.jsx)(t.h4,{id:`1-download-the-font-files`,children:`1. Download the font files`}),`
`,(0,c.jsxs)(t.p,{children:[`Download the TTF files from the `,(0,c.jsx)(t.a,{href:`https://github.com/Infomaniak/design-system/tree/main/packages/assets/fonts/fonts`,rel:`nofollow`,children:`design-system repository`}),`:`]}),`
`,(0,c.jsx)(t.h5,{id:`infomaniak-sans`,children:`Infomaniak Sans`}),`
`,(0,c.jsx)(t.p,{children:(0,c.jsx)(t.a,{href:`https://github.com/Infomaniak/design-system/tree/main/packages/assets/fonts/fonts/infomaniak-sans`,rel:`nofollow`,children:`fonts directory`})}),`
`,(0,c.jsxs)(t.ul,{children:[`
`,(0,c.jsx)(t.li,{children:(0,c.jsx)(t.code,{children:`infomaniak-sans.variable.normal.[opsz,wght].ttf`})}),`
`,(0,c.jsx)(t.li,{children:(0,c.jsx)(t.code,{children:`infomaniak-sans.variable.italic.[opsz,wght].ttf`})}),`
`]}),`
`,(0,c.jsx)(t.h5,{id:`infomaniak-mono`,children:`Infomaniak Mono`}),`
`,(0,c.jsx)(t.p,{children:(0,c.jsx)(t.a,{href:`https://github.com/Infomaniak/design-system/tree/main/packages/assets/fonts/fonts/infomaniak-mono`,rel:`nofollow`,children:`fonts directory`})}),`
`,(0,c.jsxs)(t.ul,{children:[`
`,(0,c.jsx)(t.li,{children:(0,c.jsx)(t.code,{children:`infomaniak-mono.variable.[wght].ttf`})}),`
`]}),`
`,(0,c.jsx)(t.h4,{id:`2-install-with-font-book`,children:`2. Install with Font Book`}),`
`,(0,c.jsxs)(t.p,{children:[`Double-click each downloaded `,(0,c.jsx)(t.code,{children:`.ttf`}),` file. The macOS `,(0,c.jsx)(t.strong,{children:`Font Book`}),` app opens a preview of the font,
click `,(0,c.jsx)(t.strong,{children:`Install`}),`. That's it, the font is installed system-wide.`]}),`
`,(0,c.jsx)(t.h4,{id:`3-restart-figma-optional`,children:`3. Restart Figma (Optional)`}),`
`,(0,c.jsxs)(t.p,{children:[`If Figma was open, restart it. `,(0,c.jsx)(t.strong,{children:`Infomaniak Sans`}),`/`,(0,c.jsx)(t.strong,{children:`Infomaniak Mono`}),` now appear in the font picker and the missing-font warning is gone.`]}),`
`,(0,c.jsx)(t.h3,{id:`content-security-policy-optional`,children:`Content Security Policy (Optional)`}),`
`,(0,c.jsxs)(t.p,{children:[`Most Infomaniak applications enforce a strict Content Security Policy (CSP). Since the font is fetched from our S3 server, add its host to the `,(0,c.jsx)(t.code,{children:`style-src`}),` and `,(0,c.jsx)(t.code,{children:`font-src`}),` directives:`]}),`
`,(0,c.jsx)(t.pre,{children:(0,c.jsx)(t.code,{className:`language-txt`,children:`style-src 'self' https://fonts.storage.infomaniak.com;
font-src 'self' https://fonts.storage.infomaniak.com;
`})}),`
`,(0,c.jsxs)(t.p,{children:[`If your application uses the shared `,(0,c.jsx)(t.code,{children:`docker/default.conf`}),` template, add the host to the `,(0,c.jsx)(t.code,{children:`$CSP_STYLE`}),` and `,(0,c.jsx)(t.code,{children:`$CSP_FONT`}),` variables.`]})]})}function s(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,c.jsx)(t,{...e,children:(0,c.jsx)(o,{...e})}):o(e)}var c;function l(){return(l=e((()=>{c=r(),a(),t()})))()}l();export{s as default};