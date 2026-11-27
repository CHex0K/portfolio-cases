# Color strategies — Palette Fan

Mode: Experience. The user selected [color-fan.png](../mocks/banner-color-concepts/color-fan.png) for `case-04`, `#banner-colors`. This replaces the second marketing placeholder. The site has eight finished chapters, six remaining marketing placeholders and the unchanged 47-case catalog.

## Direction contract

THESIS: Connect printed advertising, extracted color swatches and category comparison through one physical colorist's fan and analyst display.

OWN-WORLD: Retain native Cyrillic Manrope, the original title, approved short description and shared citron action. Matte printed leaves, companion swatch leaves, a brass pivot, cream frame, pedestal and contact shadows sit on warm graphite. The fixed warm scene keeps its colors in both themes; the shared header retains its existing theme behavior.

STORY: Read the case introduction, compare three banners and their main/supporting colors, select a banner or category, change repeat-placement weighting, copy a HEX value, then open the unchanged source case.

FIRST VIEWPORT: Native copy occupies the left; the fan frames a broad display on the right. The complete registered console contains a three-row gallery, category mixtures and the checkbox.

FORM: Independently generated desktop/portrait scenery contains physical materials and an empty display. A separately generated three-row advertising sprite supplies gallery artwork. Semantic HTML tables, buttons and a native checkbox occupy the display through the shared four-corner projection; no software UI or site copy is baked into the scenery.

## Implementation and responsive behavior

`src/palette-fan.js` and `src/palette-fan.css` own the chapter; `src/data/palette-fan-data.js` owns feature records and aggregation. `src/case-slots.js` selects the source project/renderer and `src/main.js` imports styles and initializes it. `src/surface-projection.js` reuses the existing four-corner projection, extracted unchanged from City Display.

Desktop uses `100svh` with a 740px minimum. The 1672x941 canvas follows viewport width until height caps its size, keeping the complete display in view and clearing the fixed header. An 846x357 native console maps to the photographed rectangle. The narrow edge mask blends quiet background only; its black stops are coverage geometry, and the artwork is untinted.

At widths up to 1100px or aspect ratios up to 4/3, normal-flow copy precedes a separate 887x1774 portrait plate, up to 650px wide. The native panels stack and actual CSS text sizes are retained. At widths up to 640px, two native tabs expose banners or categories, preserving readable controls. ArrowLeft/ArrowRight, Home and End update focus and ARIA selection; inactive panels are hidden. The supporting-color heading is shortened visually and keeps its full accessible name. The panel scrolls vertically only when needed, contains scroll chaining and permits keyboard scrolling. There is no horizontal scrolling, page-scroll timer or new animation.

## State and data contract

- Three prepared creatives represent property, food and retail categories. Six prepared local feature records, two per category, provide consistent color shares. Repeat-placement mode uses placement weights; the other mode gives one vote to each feature record. Totals remain 1 in both modes; the first blue share is 0.444 weighted and 0.36 unweighted. Mixture strip proportions and accessible palette descriptions use the computed values.
- Gallery and category controls share a selected state and expose `aria-pressed`. Weight changes preserve selection. Native color buttons copy their actual HEX value, announce success in a polite live region, and offer the code in the existing notification when clipboard access fails.
- This prepared-data description stays internal. At the user's request, no on-page qualifier about demonstrations, mockups or conditional data may be added, restored or relocated into captions, tooltips, accessible labels or other copy. The original source dialog and its factual estimate qualifications remain unchanged, including focus return.
- No live color extraction, model/API request, statistical significance calculation, significant-winner or business-outcome claim is introduced. Feature HEX values are data, not global design palette tokens. No new timers are introduced.

## Scoped visual rules

The `palette-fan-*` frontmatter roles in DESIGN.md are normative only for this case. Warm graphite ground, cream scene/display ink, the local table-heading ink, warm translucent table/tab rules and quiet selected rows describe the shipped native surface. Shared citron supplies the case action, selected thumbnail/tab and visible keyboard focus. The two fine-rule alpha values are intentional local separators, not global divider replacements. The mask's black is not visible ink. Local compact text and thumbnail/swatch geometry do not extend the global display or shape scales.

## Fidelity ledger

| Point | Shipped evidence / intentional adaptation |
| --- | --- |
| Composition | Fan behind a large cream-framed display, with native introduction and action at left. |
| Material | Independent plates retain matte leaves, brass pivot, warm ground, pedestal and contact shadows. |
| Typography | Locally bundled Manrope and live source copy retain the selected hierarchy; real-font wrapping and the shared theme-aware header remain. |
| Interface | Three ads, main/supporting HEX swatches, three category strips and the checkbox are native semantic controls at the approved density. |
| Color | Printed blue, forest green, coral and ivory remain untinted; native HEX chips and mixture strips use feature data. |
| Responsive | No phone comp was supplied; a widened portrait display, stacked tablet panels and phone tabs preserve control readability. |
| State | Real weighting, shared selection, HEX copying, keyboard tabs and clipboard error handling add local interaction without new navigation or claims. |

## Assets and provenance

Built-in GPT Image generated the three production plates: `assets/plates/palette-fan-desktop.png`, `assets/plates/palette-fan-mobile.png` and `assets/plates/palette-fan-banners.png`. [assets/palette-fan.json](../../assets/palette-fan.json) preserves exact prompts, source paths, edit history and checksums. The first narrow portrait was corrected before implementation; only the widened result is referenced by the page.

`tools/prepare_palette_fan.py` writes five shipping derivatives: desktop 1672/1200w, portrait 887/640w and the 1254x1254 advertising sprite. Exact prompts are embedded in the three PNGs and retained in sidecars beside the five public WebPs. The scoped eight-raster prompt scan found zero missing prompts. The original scoped contract and fidelity record is [implementation-brief.md](../mocks/palette-fan/implementation-brief.md).

## Verification and evidence

[Final QA](../review/palette-fan-qa.json) records 142 passing checks, zero runtime errors and a passing production build across 1672x941, 1366x768, 1440x900, 2432x1116, 390x844, 320x900, 768x1024 and 1100x800, with light/dark themes represented. Coverage includes share arithmetic/conservation, viewport fit, header clearance, no horizontal overflow, selection and weighting persistence, copy success/error, keyboard tabs, source dialog/focus return and City Display projection/qualifier regression. The Browser plugin was unavailable; installed Playwright/Chrome was used.

[Independent finish review](../review/palette-fan-finish-review.md) returned `ship` with no material fixes. A fresh independent agent used the shipped fallback because the harness exposed no named reviewer. The parent compared the selected comp with the native-size 1672px capture. One detector pass produced local palette/mask documentation advisories only; the local rules and heading ink are recorded, and no second detector pass was run.

Captures: [1672 desktop](../review/palette-fan-1672.png), [1366](../review/palette-fan-1366.png), [1440](../review/palette-fan-1440.png), [2432](../review/palette-fan-2432.png), [768](../review/palette-fan-768.png), [1100](../review/palette-fan-1100.png), [390 phone](../review/palette-fan-390.png), [320 phone](../review/palette-fan-320.png), [console](../review/palette-fan-console.png), [portrait world](../review/palette-fan-mobile-world.png) and [phone categories](../review/palette-fan-mobile-categories.png). The full phone-world view uses a 1000px-high viewport to show the complete 390px-wide artwork; its geometry remains width-based.

Pre-existing drift outside this scene is not repaired or promoted into its rules.
