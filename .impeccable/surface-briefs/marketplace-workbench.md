# Marketplace Workbench

Mode: Experience; ordinary local extension, `case-12`, `#marketplace-analytics`. Sources: `src/marketplace-gallery.js/.css` and `public/mockups/marketplace/`. No deployment.

## Intent and authority

The user requested realistic screenshots of a loaded marketplace card, product and market analytics, differences and concrete improvements, with GPT Image visual styling. Product Unboxing Workbench was selected by the assistant within delegated scope, not explicitly approved by the user. [Implementation contract](../mocks/marketplace-workbench/implementation-brief.md), `concept.png` and `ui-concept.png` persist; the UI-detail reference controls the native loaded-card-left/analytics-right layout. The whole-scene reference is not pixel approval.

THESIS: Unpack a product, its market position and its revised listing as one analysis kit.

OWN-WORLD: Icy blue-gray table, kraft carton, molded insert, charcoal backpack with orange tab, silver reading frame; native Cyrillic Manrope, slate ink, white software canvas, restrained burnt orange and the incumbent citron case action. Scene and app stay light in both themes.

STORY: Product shows the loaded Nord 20 card, monthly metrics, differences and three improvements. Market compares 12 products by price/orders with a selectable nearest-price table. Content shows revised title/description and the same product in studio/context photography. The full original case remains in its source dialog.

FIRST VIEWPORT: Original title, team/prototype attribution and source action support a dominant, readable screenshot. Desktop registration is 540/198/1005/643 within 1671×941. Portrait registration is 38/496/811/1163 within 887×1774. A scoped short-stacked crop removes 380 source pixels of decorative lead-in while preserving capture scale. At 1100×800 the screen starts at y468.734 with 331.266px visible and width749.734px. Phone captures scroll within the frame.

FORM: Four generated photographic production assets supply desktop/portrait scenery and product/context images. Software text is natively authored and captured in Chrome; generated lettering is not shipped. Twelve original captures cover three states at 1080×686, 768×900, 390×844 and 320×900, DPR2. Fifteen screenshot WebPs and six generated WebPs retain responsive delivery. [Manifest](../../assets/marketplace-workbench.json) stores exact prompts, source paths, dimensions, hashes and outputs; 39 raster provenance records have zero missing entries. Two concept references are separate from production assets.

## Data and source truth

Local `data.js` provides 12 comparison SKUs and 30 daily rows. Medians are 3490 ₽, 810 g and 12 months; the loaded product is 4290 ₽, 680 g and 24 months. Computed totals are 312 orders, 286 buyouts, 12480 views, 624 cart additions and 1226940 ₽ revenue. Conversion is 312/12480 = 2.5%; rounded differences are 23% price premium and 16% lower weight. These locally authored values are internal illustrative content, not source-case commercial evidence. There is no scraping, provider, marketplace, backend or account call. Revised copy stays within existing specifications; context photography changes the background of the same product without added claims.

Original team/prototype wording and the qualified 100-card calculation remain in the full source dialog. The explicit user instruction forbids on-page demo/mock/conditional-data qualifiers, including relocated ARIA, tooltip or caption copy. Internal provenance retains the distinction without adding such labels to the page.

## Behavior

Native gallery tabs support arrows, Home/End and focus-preserving selection; enlargement supports Escape and focus return. No autoplay, timers or automatic page movement. The standalone app supplies three routes, market row selection, clipboard success/error handling and prepared-image download. Gallery capture frames contain their own scroll.

At the user's request, the plain gallery strip is replaced by three physical ivory paper labels seated in the molded insert. Revised desktop/portrait GPT Image plates retain the blank screen and existing scene; transparent native buttons place live text on those labels. Selected text uses burnt-orange ink, heavier weight and an underline. Keyboard focus outlines only the text, preserving the pictured material. Hit areas retain at least 42px desktop/44px phone; a fixed grid row centers them on the paper even when the physical label is shorter. No filled web-toolbar rectangle remains. Exact edit prompts, new `*-tabs` assets and prior plate history are retained in the manifest. A focused 66-check pass covered five widths with no runtime errors; production build passed.

## Verification and evidence

[Gallery QA](../review/marketplace-qa.json): 201 checks across widths 1671/1366/1440/2432/390/320/768/1100, light/dark coverage, zero runtime errors. [Functional QA](../review/marketplace-functional-qa.json): 18 checks for native selection, copy success/error, prepared download, data text floor, direct anchors, pointer selection and stable page position. Data arithmetic assertions passed. One detector pass produced local palette/type advisories and functional 10px warnings; functional labels were raised to 12px and captures refreshed. No second scan was run. The production build passed after the final fix.

[Full independent review](../review/marketplace-finish-review.md) identified F1: the 1100×800 initial viewport placed the software below the fold. [Scoped fix QA](../review/marketplace-f1-qa.json) and [scored verdict](../review/marketplace-finish-verdict.md) resolve F1 through CSS cropping only, with adjacent 768/390/1366 compositions intact. The verdict is `ship` for that scored fix, not a fresh whole-surface review. Whole-scene diff 0.7564 is retained; the reviewer rejected the numeric screen-region `missing` result 0.5310 after inspecting the crop against the UI-detail layout authority. No additional audit or build belongs to this documentation pass. Pre-existing global documentation drift remains outside scope.
