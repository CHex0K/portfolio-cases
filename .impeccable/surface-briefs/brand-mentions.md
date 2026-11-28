# Brand mentions — case 25

The user requested a foreground table containing the source and text of company mentions, against Telegram- and VK-like feeds. The supplied screenshots are style references only; none of their pixels, texts, identities or posts are used. A separate comment-detection scenario must show a brand mentioned in a reply rather than in the source post.

## Implemented composition

`#brand-mentions` is a full-bleed charcoal scene with layered, authored social-feed windows. After the user's appearance correction, Telegram follows the supplied dark reference: nearly black wallpaper with original purple/blue line-art doodles, flat #202020 messages, bold Arial text, purple links and emoji-reaction capsules, date pills, views/time and a comments strip. VK follows the supplied dark desktop reference: #222 header and posts, blue logo, gray search field, navigation rail, right feed sidebar, community headers, subscription controls, outlined reaction icons and nested comments. A third distant VK window adds depth below the introduction. All background content is native HTML/CSS, decorative, inert and excluded from accessibility and scroll anchoring. It is static; no message timers or automatic page/selection movement are introduced. Hotel, bank-card and parcel photos are reused from the existing generated review-wall assets, not from the user's references. The doodle wallpaper in `public/images/mentions-telegram-doodles.svg` is newly authored vector art; reference screenshot pixels are never embedded.

In front, an actual Chrome screenshot of the separately authored «Мониторинг» interface shows a source table, highlighted brand phrases, canonical company names and whether each result comes from a post or comment. The native product is in `public/mockups/mentions/`. The scene retains the portfolio's Manrope, citron case action and unchanged full source case. No on-page sample-data/mockup disclaimer, fabricated accuracy score or business metric is added.

## Data and behavior

Six written records cover Telegram and VK, four companies and three comments. Ozon is also represented by the inflected Russian alias «Озоне»; the table retains the canonical company name. The examples are local authored material, not collected social posts or evidence of commercial NLP accuracy. No company service or social API is called.

«Все упоминания» shows six rows. «Из комментариев» shows three rows and the selected original post next to the reply containing the company name. All three parent posts contain no company name. Each comment has its own capture; selecting it updates the screenshot, background highlight and accessible context. Row selection in the full table highlights its social source without changing the view. At the user's request, the source caption below the screenshot, the footer count of mentions/companies and the source-saved confirmation have been removed from every view. Authored UI text uses ordinary punctuation instead of the middle-dot separator, following the repository's AGENTS.md convention.

The image uses native button overlays measured from the same browser capture. They cover the real screenshot rows and view controls, without inventing inaccessible painted interaction. Arrow keys switch views or move between rows; selection announcements include the actual text and comment parent. The matching decorative feed translates its selected post to the top of its window, without document scrolling; reduced motion disables this transition. Images decode before a view is committed. A failed load keeps the usable prior view and exposes a meaningful error; retry works. Rapid requests settle on the latest selection.

The frame maintains a fixed outer height when switching views. On mobile and tablet, long captures scroll inside the frame. Selection and source emphasis never use document scrolling. Desktop scenes fit the viewport; stacked layouts preserve natural page flow. Native background windows have no external navigation or controls.

## Sources and reproduction

- `src/brand-mentions.js`, `src/brand-mentions.css`: scene, source feeds, screenshot gallery and controls.
- `src/data/brand-mentions.js`: six canonical records; copied exactly to the public product by the capture tool.
- `src/data/mentions-layouts.json`: measured native row/tab rectangles for every capture profile and state.
- `public/mockups/mentions/{index.html,product.js,product.css,data.js}`: functional authored product, with hash navigation and comment-context selection.
- `tools/capture_mentions.mjs`: captures four states at 1180×720, 768×820 and 390×844, DPR2; full-page screenshots retain all rows. Unique capture URLs force the intended state to initialize, and the product also handles hash changes itself.
- `artifacts/mentions/`: twelve real browser PNGs. `public/images/mentions-*.webp`: twelve shipping derivatives and their origin sidecars.
- `assets/mentions-workspace.json`: capture URLs, viewports, hashes, dimensions, file sizes and source-data hash. No new image-generation call was used for this case.

## Verification

Eight profiles passed: 1671×941, 1366×768, 2525×1185, 1101×700, 1100×800, 768×1024, 390×844 and 320×740. Both views have aligned screenshot/canvas/control geometry and no horizontal page overflow. Desktop frames clear the header and fit the screen.

Behavior checks cover all six source highlights, all three comment contexts, keyboard focus/navigation, rapid view changes, original case dialog, one-gesture next-case navigation, contained mobile scrolling, image-load error preservation/recovery, and standalone product/hash behavior. Canonical data and the public copy match; parent-post and comment records are consistent. No runtime errors occurred. Evidence: `.impeccable/review/mentions-qa.json` and `mentions-{all,comments}-final-*.png`. Build and whitespace checks pass.
