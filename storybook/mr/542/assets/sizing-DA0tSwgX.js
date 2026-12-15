import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{l as t,s as n}from"./blocks-hUvJAagp.js";import{a as r}from"./chunk-W22LQPXL-DAacIxBz.js";import{i,r as a}from"./react-DITjJg24.js";function o(e){let t={a:`a`,code:`code`,em:`em`,h1:`h1`,h2:`h2`,h3:`h3`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,ul:`ul`,...i(),...e.components},{Table:r}=t;return r||c(`Table`,!0),(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(n,{title:`Design Tokens/T2/Sizing`}),`
`,(0,l.jsx)(t.h1,{id:`sizing`,children:`Sizing`}),`
`,(0,l.jsx)(t.p,{children:`The Design System intentionally does not expose general-purpose dimension tokens (widths and heights).
This page explains why, lists the sizes the DS does cover, and describes what to do — as a designer or as
a developer — when a fixed size is genuinely required. The same principles apply to any other category of
values the DS voluntarily leaves uncovered, today or in the future.`}),`
`,(0,l.jsx)(t.h2,{id:`why-there-are-no-sizing-tokens`,children:`Why there are no sizing tokens`}),`
`,(0,l.jsx)(t.p,{children:`Sizes are contextual: they should adapt to their content and their container rather than follow a fixed
scale. The DS therefore keeps dimensions minimal:`}),`
`,(0,l.jsxs)(t.ul,{children:[`
`,(0,l.jsxs)(t.li,{children:[(0,l.jsx)(t.strong,{children:`T1 dimension primitives`}),` exist, but as raw material for the DS team to build its own components — not
as a product-facing sizing scale.`]}),`
`,(0,l.jsxs)(t.li,{children:[(0,l.jsx)(t.strong,{children:`Semantic and component sizes`}),` are exposed case by case, where a shared size genuinely makes sense:
icon sizes (T2), avatar, badge and button sizes (T3). See "What the DS covers today" below.`]}),`
`]}),`
`,(0,l.jsxs)(t.p,{children:[`On the web, no sizing utility resolves from the DS tokens: numeric utilities such as `,(0,l.jsx)(t.code,{children:`w-8`}),` or `,(0,l.jsx)(t.code,{children:`w-54`}),` are
disabled, Tailwind's default scales are reset, and the named spacing tokens feed the spacing utilities
only (`,(0,l.jsx)(t.code,{children:`p-md`}),`, `,(0,l.jsx)(t.code,{children:`gap-lg`}),`, …) — not `,(0,l.jsx)(t.code,{children:`w-*`}),`, `,(0,l.jsx)(t.code,{children:`h-*`}),` or `,(0,l.jsx)(t.code,{children:`size-*`}),`. Arbitrary values (`,(0,l.jsx)(t.code,{children:`w-[56px]`}),`) remain
available — see the `,(0,l.jsx)(t.a,{href:`./?path=/docs/design-tokens-getting-started-web-tailwind-v4--docs`,children:`Tailwind guide`}),`
for the full namespace mapping. A fixed width should be a conscious decision, not a habit.`]}),`
`,(0,l.jsx)(t.h2,{id:`prefer-fluid-layouts`,children:`Prefer fluid layouts`}),`
`,(0,l.jsx)(t.p,{children:`Before reaching for a fixed size, make the layout fluid:`}),`
`,(0,l.jsxs)(t.ul,{children:[`
`,(0,l.jsx)(t.li,{children:`Let components adapt to their content or their container.`}),`
`,(0,l.jsxs)(t.li,{children:[`Use percentages and automatic dimensions (`,(0,l.jsx)(t.code,{children:`auto`}),`, `,(0,l.jsx)(t.code,{children:`100%`}),`, `,(0,l.jsx)(t.code,{children:`max-w-full`}),`, …) as much as possible.`]}),`
`,(0,l.jsxs)(t.li,{children:[`Prefer constraining (`,(0,l.jsx)(t.code,{children:`max-width`}),`, `,(0,l.jsx)(t.code,{children:`min-width`}),`) over fixing (`,(0,l.jsx)(t.code,{children:`width`}),`, `,(0,l.jsx)(t.code,{children:`height`}),`).`]}),`
`,(0,l.jsx)(t.li,{children:`Treat fixed dimensions as a last resort, not a starting point.`}),`
`]}),`
`,(0,l.jsx)(t.h2,{id:`when-a-fixed-size-is-legitimate`,children:`When a fixed size is legitimate`}),`
`,(0,l.jsx)(t.h3,{id:`as-a-designer`,children:`As a designer`}),`
`,(0,l.jsx)(t.p,{children:`You may fix a dimension only for product-specific cases the DS does not cover. First check whether an existing T2/T3 sizing token fits. If one does, use it.`}),`
`,(0,l.jsxs)(t.p,{children:[`If none fits, use a hardcoded value. `,(0,l.jsx)(t.em,{children:`Do not create variables in product files: all variables live in the Design System library.`})]}),`
`,(0,l.jsx)(t.p,{children:`Annotate the value in Figma so developers know it is intentional and not a drift from the DS.`}),`
`,(0,l.jsxs)(t.p,{children:[`Give it a short description of its intent, for example: `,(0,l.jsx)(t.em,{children:`"Max width of table columns in kDrive"`}),`.`]}),`
`,(0,l.jsx)(t.p,{children:`If the same value comes up in several places or across products, and is generalizable, raise it with the DS team so they can decide whether it deserves a token.`}),`
`,(0,l.jsx)(t.h3,{id:`as-a-developer`,children:`As a developer`}),`
`,(0,l.jsx)(t.p,{children:`You may use a fixed dimension only if it is also fixed in the mockup and annotated as intentional (see above).`}),`
`,(0,l.jsx)(t.p,{children:`Avoid scattering raw arbitrary values:`}),`
`,(0,l.jsx)(t.pre,{children:(0,l.jsx)(t.code,{className:`language-tsx`,children:`// Discouraged: an unnamed magic value, hard to find and to maintain
<div className="w-[56px]" />
`})}),`
`,(0,l.jsx)(t.p,{children:`Instead, turn hardcoded values into named constants in the product code when it helps readability or reuse, for example:`}),`
`,(0,l.jsx)(t.pre,{children:(0,l.jsx)(t.code,{className:`language-css`,children:`:root {
  --kdrive-table-column-max-width: 56px;
}
`})}),`
`,(0,l.jsx)(t.pre,{children:(0,l.jsx)(t.code,{className:`language-tsx`,children:`<div className="w-(--kdrive-table-column-max-width)" />
`})}),`
`,(0,l.jsxs)(t.p,{children:[(0,l.jsx)(t.code,{children:`w-(--kdrive-table-column-max-width)`}),` is the Tailwind v4 shorthand for `,(0,l.jsx)(t.code,{children:`w-[var(--kdrive-table-column-max-width)]`}),`. The
same approach applies to `,(0,l.jsx)(t.code,{children:`h-*`}),`, `,(0,l.jsx)(t.code,{children:`min-w-*`}),`, `,(0,l.jsx)(t.code,{children:`max-w-*`}),` and `,(0,l.jsx)(t.code,{children:`size-*`}),` utilities.`]}),`
`,(0,l.jsx)(t.p,{children:`These constants stay in the product codebase. They are not part of the Design System.`}),`
`,(0,l.jsx)(t.h2,{id:`what-the-ds-covers-today`,children:`What the DS covers today`}),`
`,(0,l.jsx)(r,{headers:[`Tokens`,`Tier`,`Docs`],rows:[[(0,l.jsx)(t.code,{children:`icon.size.xs → icon.size.xl`}),`T2`,(0,l.jsx)(t.a,{href:`./?path=/docs/design-tokens-t2-icon--docs`,children:`Icon`})],[(0,l.jsx)(t.code,{children:`avatar.size`}),`T3`,(0,l.jsx)(t.a,{href:`./?path=/docs/design-tokens-t3-avatar--docs`,children:`Avatar`})],[(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(t.code,{children:`badge.size.content`}),` `,(0,l.jsx)(t.code,{children:`badge.size.dot`})]}),`T3`,(0,l.jsx)(t.a,{href:`./?path=/docs/design-tokens-t3-badge--docs`,children:`Badge`})],[(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(t.code,{children:`button.size`}),` `,(0,l.jsx)(t.code,{children:`button.icon.size`})]}),`T3`,(0,l.jsx)(t.a,{href:`./?path=/docs/design-tokens-t3-button--docs`,children:`Button`})]]}),`
`,(0,l.jsx)(t.p,{children:`If none of these fit and the size is genuinely required, follow the fixed-size path above. And if the same
need resurfaces across products, raise it with the DS team: it may deserve a token.`})]})}function s(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,l.jsx)(t,{...e,children:(0,l.jsx)(o,{...e})}):o(e)}function c(e,t){throw Error(`Expected `+(t?`component`:`object`)+" `"+e+"` to be defined: you likely forgot to import, pass, or provide it.")}var l;function u(){return(u=e((()=>{l=r(),a(),t()})))()}u();export{s as default};