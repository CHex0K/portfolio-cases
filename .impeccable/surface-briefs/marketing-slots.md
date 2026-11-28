# Advertising and marketing case slots

Mode: Experience. A narrow extension of the incumbent portfolio, implemented in `src/case-slots.js` and `src/case-slots.css`, imported by `src/main.js` and appended by `src/render.js` inside `#showcase`.

## User intent and scope

The user requested temporary places for eight advertising and marketing cases. The first two, `case-03` and `case-04`, now implement the explicitly selected [City Display](banner-city.md) and [Palette Fan](palette-fan.md) compositions. The third, `case-07`, implements [Editor's Console](llm-editor.md), selected by the assistant within delegated visual scope rather than explicitly approved by the user. The fourth, `case-12`, implements [Marketplace Workbench](marketplace-workbench.md), also assistant-selected within delegated scope. The fifth, `case-24`, implements [YouTube Monitor](youtube-monitor.md) with the user's MrBeast source clip and a prepared PRIME detection result. The sixth, `case-25`, implements [Brand Mentions](brand-mentions.md), with real screenshots of an authored source table, comment detection and layered Telegram/VK-like feeds. The remaining two retain concise, faithful descriptions, full original case text and empty demo areas. Together with the original six featured chapters, the site has twelve finished chapters; the searchable 47-case catalog remains intact.

## Direction contract

THESIS: Make eight additional marketing projects findable and understandable; show City Display, Palette Fan, Editor's Console, Marketplace Workbench and YouTube Monitor and Brand Mentions while two future demo areas remain visibly unfinished.

OWN-WORLD: Retain the portfolio's open editorial layout, locally bundled Cyrillic Manrope, incumbent blue, peach, sage and ice theme pairs, and shared citron case action. Native text and layout supply the complete interface.

STORY: Reach «Реклама и маркетинг.» after the six featured chapters, choose one of eight plain jump links, read its summary, then open the original case details or continue to the catalog.

FIRST VIEWPORT: The section header names the eight-case group and provides a quiet two-column index. The first four destinations are City Display, Palette Fan, Editor's Console and Marketplace Workbench; each of the four remaining desktop slots places the original project title, summary and «Разобрать кейс» action beside an empty area labeled «Место для демо».

FORM: A scoped extension of the incumbent material-diorama portfolio. The four placeholders are native HTML/CSS, with a thin dashed outline and gentle existing corner geometry. The first two destinations add approved physical advertising scenes; the third adds assistant-selected editorial hardware; the fourth adds an assistant-selected unboxing workbench. Generated scenery and native controls follow their separate scoped rules and prepared-content contracts. At the user's request, on-page qualifier copy in all four is absent and must not be restored or relocated into accessible labels, tooltips or other copy.

FINISH: Implementation QA and independent finish review are complete. This brief and the scoped DESIGN.md/sidecar additions record the shipped extension.

## Source mapping

Titles are read from `projects` in `src/data/projects.js`, which retains `src/data/cases.json` source titles. The summaries in `src/case-slots.js` are faithful short descriptions; City Display and Palette Fan use approved short copy in `src/banner-city.js` and `src/palette-fan.js`. The existing `data-case` dialog supplies the full challenge, work, result and qualifications.

| Source ID | Original title | Jump anchor | Existing tone |
| --- | --- | --- | --- |
| case-03 | Анализ рекламных баннеров и результатов A/B тестов | `#banner-ab-tests` | fixed City slate |
| case-04 | Анализ цветовых стратегий рекламных баннеров | `#banner-colors` | fixed Palette Fan warm graphite |
| case-07 | Оценка качества языковых моделей для маркетинговых задач | `#marketing-llm` | fixed Editor's Console sage/ivory |
| case-12 | Аналитика товаров и создание контента для маркетплейсов | `#marketplace-analytics` | ice |
| case-24 | Сбор YouTube роликов брендов и обнаружение рекламы | `#youtube-brand-ads` | peach |
| case-25 | Анализ постов и комментариев с упоминаниями компаний | `#brand-mentions` | blue |
| case-26 | Сбор трендовых роликов для разработки рекламных креативов | `#creative-trends` | sage |
| case-29 | Подбор локаций наружной рекламы | `#outdoor-locations` | ice |

## Layout and type

The group is `#marketing-slots`, after the six original featured chapters and before the catalog. City Display, Palette Fan, Editor's Console and Marketplace Workbench are real `.chapter` sections with their own viewport/portrait layouts, documented in [banner-city.md](banner-city.md), [palette-fan.md](palette-fan.md) [llm-editor.md](llm-editor.md) and [marketplace-workbench.md](marketplace-workbench.md). The four placeholder slots use an open `.9fr 1.1fr` grid, a fluid 36–96px gap, minimum height of 62svh and 72px vertical padding. At widths up to 900px, copy and placeholder stack with a 32px gap and 56px padding; the minimum section height is removed. At widths up to 640px, the jump index becomes one column and slot padding is 44px. Existing page-width gutters remain in force.

The scoped group-header and slot-title roles, including phone/tablet overrides, are recorded in DESIGN.md frontmatter; the 64px endpoint belongs only to this group header. Body copy uses the incumbent reading family, with 16px summaries and 15px phone summaries. Empty areas use a 16:10 aspect ratio, minimum desktop height of 280px, a 12px radius and a 1px dashed scene-ink mix. Phone areas retain at least 210px height. Each area names the materials intended for its future demo without displaying invented examples.

## Behavior and accessibility

Native jump links use existing anchor handling. Existing case buttons open the source-backed native modal dialog and retain Escape, browser history and focus restoration. The four placeholders inherit theme-aware scene tokens; City Display keeps fixed slate, Palette Fan fixed warm graphite, and Editor's Console fixed sage/ivory, and Marketplace Workbench fixed ice/white. Visible focus, shared button states, normal vertical scrolling and the existing reduced-motion path remain. All four finished marketing chapters add local native selections without new animation or timers; Palette Fan also supplies weighting, HEX copying and keyboard-operable phone tabs. Editor's Console adds six blind comparisons and a personal leaderboard without calls to models or a backend.

## Verification and evidence

Implementation QA reported 58 passing checks at 1440px in light/dark themes, 390px in light/dark themes and 320px in light. Checks covered all eight slots without horizontal overflow, jump navigation, original dialog content and focus return. Runtime errors: zero. Production build: passed. An independent finish reviewer returned `ship`; the shipped fallback definition was used because the named reviewer definition was unavailable. One detector pass raised an advisory about the group header's undocumented 64px endpoint; the scoped typography roles now record the source value. No second detector pass was run.

Existing review captures:

- [Index](../review/marketing-slots-index.png)
- [Desktop light](../review/marketing-slots-desktop-light.png)
- [Desktop dark](../review/marketing-slots-desktop-dark.png)
- [Mobile light](../review/marketing-slots-mobile-light.png)
- [Mobile dark](../review/marketing-slots-mobile-dark.png)

These captures and the 58 checks describe the original placeholder extension. The completed first case has its own [110-check QA and independent finish review](banner-city.md#verification-and-evidence); the second has [142-check QA and independent finish review](palette-fan.md#verification-and-evidence). The third has [409 browser checks, arithmetic coverage and a full finish review followed by a scored footer-fix verdict](llm-editor.md#verification-and-evidence), with generated blank scenery and locally authored sentences. The fourth has [201 gallery checks, 18 functional checks and a scored viewport fix](marketplace-workbench.md#verification-and-evidence), with real native app captures and generated photographic materials. The other four placeholders still ship no raster assets or demonstration data. Pre-existing documentation drift outside this surface is not reconciled by this pass.
