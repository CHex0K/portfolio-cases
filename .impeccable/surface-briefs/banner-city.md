# Banner analysis — City Display

Mode: Experience. The user explicitly selected [city-display.png](../mocks/banner-ab-concepts/city-display.png) on 2026-11-27 for `case-03`, `#banner-ab-tests`. This replaces the first marketing placeholder with a real `.chapter`. The original six chapters, seven remaining placeholders and source-detail dialog are preserved.

## Direction contract

THESIS: Make banner features and prepared A/B results tangible through two physical advertising lightboxes and an analyst kiosk on the same pavement.

OWN-WORLD: Retain the portfolio's locally bundled Cyrillic Manrope, native source title, short approved copy and citron case action. Slate concrete, stone, thin lightbox frames and natural tree shadows supply the material world. Scene colors stay fixed in both site themes; the shared header retains its existing theme behavior.

STORY: Read the project introduction, compare two fictional campaign variants, select A/B or a prepared feature, then open the unchanged full source case.

FIRST VIEWPORT: Left copy and action share the desktop viewport with two upper-right posters and a low, broad foreground kiosk. The native feature table and two-row metrics table occupy its display opening.

FORM: Independently generated desktop and portrait scenery contains architecture, printed ads, hardware and contact shadows. The empty display receives semantic HTML tables and buttons through a four-corner CSS matrix. The approved concept is a reference, not a shipping screenshot.

## Implementation and responsive behavior

`src/banner-city.js` and `src/banner-city.css` own this scene. `src/case-slots.js` supplies the source project and selects its renderer; `src/main.js` imports the styles and initializes alignment. The group introduction now describes eight cases without implying all demos are unfinished.

Desktop height is `100svh` with a 740px minimum. The 1671×941 plate follows the scene height; its top offset clears the fixed header and copy reserves space before the first billboard. A narrow edge mask blends the quiet wall without tinting the ads or display.

At widths up to 1100px or aspect ratios up to 4/3, normal-flow copy precedes the independently generated 887×1774 portrait plate. Tables stack, equal headline/CTA cells span A/B, and text retains its actual CSS size. The compact panel scrolls internally when required, contains scroll chaining and supports keyboard scrolling. No new motion or timers are introduced.

## State and evidence contract

- The fictional ads and conditional figures are prepared examples: 12,000 impressions each; 240/300 clicks derive 2.0%/2.5% CTR. The on-page qualifier was removed at the user's explicit request; do not restore it in captions, tooltips, accessible labels or elsewhere in this case.
- Poster buttons and result-table A/B keys select or deselect a variant, updating the related feature column and metric row. Desktop headline/offer/CTA buttons highlight corresponding areas on both posters. Phones retain A/B selection and plain feature labels.
- Native buttons expose pressed states, keyboard activation and visible focus. A polite live region announces selection. The native tables retain captions and row/column headings.
- There is no upload, live model, external advertising request, significance calculation or significant-winner claim. The case action opens the original full case with its existing qualifications and focus return.

## Fidelity ledger

| Point | Shipped evidence / intentional adaptation |
| --- | --- |
| Composition | Left copy, two upper-right physical lightboxes and low stone kiosk retain the selected comp's topology. |
| Material and ground | Generated slate concrete, tree shadows, thin frames and stone contact remain physical scene content. |
| Type and copy | Native Manrope, original source title, approved short description and «Разобрать кейс» remain live; reserved copy width changes line wrapping. |
| Comparison density | Three feature rows and two result rows retain the approved density and conditional figures. |
| Theme and header | Fixed slate scene with the existing functional theme-aware header. |
| Responsive form | No phone comp was supplied; separate portrait scenery, stacked tables, equal-cell merging and internal scrolling preserve readable native text. |
| Local interaction | Native selection and prepared highlights add local state without new navigation or analysis claims. |

## Assets and provenance

Built-in GPT Image generated both production plates. [assets/banner-city.json](../../assets/banner-city.json) preserves exact prompts, sources and checksums; PNG originals are `assets/plates/banner-city-desktop.png` and `assets/plates/banner-city-mobile.png`. Exact prompts are embedded in both source PNGs, with prompt sidecars beside all four public WebPs. `tools/prepare_banner_city.py` reproducibly prepares desktop 1671/1200w and portrait 887/640w derivatives with those sidecars/checksums. The scoped six-raster metadata scan found zero missing prompts; metadata persistence left final RGB/WebP pixels unchanged. The original implementation and fidelity record is [implementation-brief.md](../mocks/banner-city/implementation-brief.md).

## Verification and evidence

[Final QA](../review/banner-city-qa.json) records 110 checks, zero runtime errors and a passing production build across 1672×941, 1366×768, 1440×900, 2432×1116, 390×844, 320×900, 768×1024 and 1100×800, with light and dark themes represented. Checks cover viewport fit, horizontal overflow, header clearance, registration, selections, keyboard operation, source dialog/focus return and compact scrolling. The Browser plugin was unavailable; installed Playwright/Chrome was used.

[Independent finish review](../review/banner-city-finish-review.md) returned `ship` with no material fixes. A fresh separate agent used the shipped fallback definition because the harness exposed no named reviewer. The parent compared the selected comp and native-size desktop capture together. One mechanical detector pass produced scoped documentation advisories; no second pass was run. The black mask is coverage geometry, while the fine rule, local poster radius and scoped title roles are recorded without broadening the global system.

Captures: [1672 desktop](../review/banner-city-1672.png), [1366](../review/banner-city-1366.png), [1440](../review/banner-city-1440.png), [2432](../review/banner-city-2432.png), [768](../review/banner-city-768.png), [1100](../review/banner-city-1100.png), [390 phone](../review/banner-city-390.png), [320 phone](../review/banner-city-320.png), [console](../review/banner-city-console.png), [portrait world](../review/banner-city-mobile-world.png) and [selected state](../review/banner-city-selection.png).

Pre-existing drift outside this surface is not repaired or promoted into the City Display system.
