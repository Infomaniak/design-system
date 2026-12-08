---
'@infomaniak-design-system/components': patch
---

`<a esds-button>` no longer forces `role="button"` on anchors: styled links keep their implicit `link` role, remain announced as links and stay in links navigation (screen-reader links list, VoiceOver rotor). Activation is native — Enter activates, Space scrolls the page (the Space→click override was removed). `disabled`/`loading` handling on anchors (`aria-disabled`, `aria-busy`, `tabindex="-1"`) and `<button esds-button>` are unchanged.
