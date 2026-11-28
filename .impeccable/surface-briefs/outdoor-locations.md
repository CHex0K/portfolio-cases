# Outdoor advertising locations — case 29

The user requested a Moscow-map background with ten outdoor surfaces, selectable statistics and ten distinct images, explicitly permitting invented visibility, footfall and priority metrics. They clarified that classic billboard photographs should be included in the image pool alongside other outdoor formats. This implements the last marketing placeholder, `case-29 / #outdoor-locations`; fourteen showcase cases and all 47 original catalog entries remain. The original source-case wording and qualified efficiency estimate are untouched.

## Composition and assets

A locally rendered Moscow map fills the desktop background. Sage park areas, cream streets, muted water blue and light gray land use keep the map behind the interface. A left project note and audience selector balance a floating light inspector on the right. Ten miniature advertising structures use photographic faces, support posts, ground shadows, numerical priority badges and selected-location labels. Short desktop screens omit duplicate card headings and secondary prose to keep primary statistics in view. Phone layouts flow normally and a marker tap opens the selected card in a native dialog.

Ten separate built-in GPT Image requests produced the street-image pool: Pushkinskaya citylight, Novy Arbat shelter, Smolenskaya digital billboard, Kutuzovsky roadside billboard, Moscow City LED screen, Belorusskaya billboard, VDNKh citylight, Sokolniki shelter, Taganskaya screen and a Park Gorky panoramic panel. These are generated location illustrations, not surveyed inventory photographs. They include several classic 6x3 billboards. No generated interface pixels, labels or statistics are embedded in the photographs. Two transient service failures were retried through the same built-in generator; all ten final outputs succeeded.

Original PNGs live in `assets/plates/outdoor/`. Each produces a 960px WebP and a 160px thumbnail in `public/images/outdoor/`. The ten photos and ten thumbnails total 1,537,940 bytes. `assets/outdoor-locations.json` retains every exact prompt, generation mode, original/derivative paths and SHA-256 hashes. `assets/outdoor-image-sources.json` is the export input; `python -X utf8 tools/prepare_outdoor_assets.py` rebuilds shipping images without changing the originals.

## Map provenance and limits

The background derives from Kirill Shrayber's *Moscow Russia street map.svg*, published under CC0 on Wikimedia Commons: https://commons.wikimedia.org/wiki/File:Moscow_Russia_street_map.svg . Its OpenStreetMap contribution is credited separately on the map, with a copyright/license link. The source artwork is a 2024 map, not a live navigation service.

The fetched SVG prefix contains complete land, park, water and residential-street geometry layers. A streaming XML parser keeps completed geometry and discards the interrupted last layer; later highway and label layers are omitted. This valid vector subset is cropped centrally, its palette is softened in SVG, and headless Chromium exports a crisp 3200x1967 image. The final local WebP is 515,104 bytes. Provider placeholders and failed tile responses are never shipped. The source prefix hash, selected-layer limitation and exact crop are recorded in the manifest. The build helper is `tools/prepare_outdoor_map.py`, with `tools/render_outdoor_map.mjs` for local vector rendering; the original cached SVG is under ignored `.impeccable/cache/outdoor-locations/`.

Placements are approximate scenarios selected on the published artwork, not geocoded or surveyed advertising assets. Latitude/longitude metadata describes their named areas; the interface uses documented artwork positions for this visual example. Small phone offsets separate nearby surfaces. Runtime requests for all images and the map are local; there is no API key, tile fetch, routing service or backend. The user's instruction against on-page demonstration/sample-data notices is respected, without claiming a real inventory or commercial results in the project documentation.

## Metrics and behavior

`src/data/outdoor-locations.js` supplies ten records with visibility, people/day, vehicles/day, exposure seconds, format, dimensions, metro distance and a short location rationale. Raw numbers are user-authorized prepared values. Priority is computed rather than independently invented: visibility stays on a 0–100 scale, footfall is capped at 60,000 people/day and vehicle traffic at 150,000/day before weighting. Balanced weights are .45/.30/.25, pedestrian weights .35/.55/.10 and driver weights .35/.05/.60. Rounded scores are bounded to 0–100; high starts at 75 and medium at 60. Source values are not changed by selecting an audience.

Marker clicks or the location menu synchronize name, picture, format, metrics and selected state. Audience buttons recompute every badge and the selected card. Plus/minus zoom about the map working area; drag pans with coverage bounds; “Все точки” restores the camera. Keyboard arrows pan, plus/minus zoom and Escape resets when the map itself has focus. Ordinary wheel navigation is retained. The interface never calls document scrolling during selection.

On phones a native dialog shows the complete selected card after a marker tap. Its dropdown remains synchronized, and close, Escape and backdrop dismissal use normal dialog behavior. Nearby markers remain individually clickable at 320px and 390px. Both primary and dialog dropdowns have distinct IDs and labels. Status announcements, pressed states and visible focus support accessibility; reduced motion disables transitions. No storage, external likes or outbound messages are involved.

## Verification

Eight profiles: 2525x1185, 1670x941, 1366x768, 1101x700, 1366x600, 768x1024, 390x844 and 320x740. A 455-check report covers all ten selections on every profile, image/name synchronization, score arithmetic and audience changes, page-position stability, horizontal overflow, desktop card bounds, zoom/reset, mouse pan, map keyboard controls, source-case dialog and mobile detail/menu/Escape behavior. No browser runtime errors occurred. Additional real-pointer checks click all ten map structures at 1366px, 1101px, 390px and 320px, with no missed targets after compact-layout adjustments.

Evidence lives in ignored `.impeccable/review/outdoor-qa.mjs`, `outdoor-qa.json`, `outdoor-hit-check.mjs` and responsive screenshots. Production build, UTF-8 without BOM, source punctuation, image hashes and final asset checks are part of the final verification.
