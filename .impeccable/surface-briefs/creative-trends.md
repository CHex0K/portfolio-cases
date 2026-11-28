# Creative Wall — case 26

The user selected `.impeccable/mocks/trend-video-concepts/creative-wall-frequency.png` on 28 November 2026, following the explicit addition of a trend explanation and frequency statistics. This replaces only the `case-26 / #creative-trends` placeholder. The complete original case and its qualified time-saving estimate remain unchanged in the source dialog. Thirteen authored chapters and all 47 catalog entries remain available; only the outdoor-location slot is unfinished.

## Composition

The built-in GPT Image tool edited the selected reference into an empty photographic charcoal-wall/perforated-graphite-board plate, retaining metal, screws, light, perspective and contact shadow. It contains no interface pixels, labels, chart or video. Native HTML places the project copy on the left, toolbar above the board, portrait video card on the left of the board, four reference cards above a light clipped analytical sheet on the right. Mint selection, citron filters and the established Manrope/case action tie it to the portfolio. Full exact prompt, original plate hash and shipping derivatives are in `assets/creative-trends.json`.

The 1670x941 world stays proportional and centers below the fixed header. Native content occupies insets 7%/6.1%/6%/33.8%. At narrow or portrait proportions the scenery yields to a native graphite perforated panel with the same materials; content flows rather than reducing body type. Phone reference cards form a readable two-column grid. Eligible desktop sections fit one viewport; below 700px height the section retains a 700px minimum and normal paging rules permit reading it. The chapter has no timer or automatic scrolling; selecting data never invokes document scrolling.

## Media and prepared content

Four actual Mixkit clips are downloaded with yt-dlp: orange juice 10428, iced coffee 796, moisturising cream 45160 and handmade-soap packaging 2812. Their source pages, safe media URLs and license links are retained, without cookies or request headers. Shipping files are H.264/yuv420p MP4, original durations 15/17.04/5.76/20.04 seconds, and extracted source frames. All four sources are silent; no artificial soundtrack is added. The HTML volume property is initially 5%, consistently with the other cases. Runtime requests are local.

Descriptions are authored against inspected source frames and visible motion. They describe scale change, liquid texture, product macro and packing process. Weekly observations are locally prepared presentation records, not collected trend statistics or commercial outcome evidence. Default observations are 9/16/38 of 240 unique videos per week; current frequency 38/240 gives 15.8%. Other references use their own three observations. `trendFrequency` computes every displayed share and validates the denominator/count. Bar heights compare shares, not raw counts, if denominators differ. Every button exposes both count and denominator accessibly. The user's requested absence of on-page demonstration/sample-data qualifiers is preserved, including hidden labels.

## Behavior

- Topic filters show matching references and select one if the old selection no longer matches.
- Selecting a reference pauses prior playback and synchronizes media, poster, two source keyframes, explanation, evidence interval, counts and chart. It does not autoplay.
- The central play button, native controls, evidence interval and frame buttons support real playback and seeks. Metadata-dependent seeks apply only to the current selection. Videos stop when offscreen, on another chapter, on document hiding and when the source dialog opens; returning never resumes automatically.
- Three chart buttons select a week and update count/share. Filters, references and weeks support Left/Right/Home/End with preserved document position and visible focus.
- The bookmark persists known reference IDs in browser-local storage. Storage denial falls back to current-session selection with a meaningful status.
- Media errors show a meaningful message; another reference or retry remains available. The original case dialog and one-wheel next-case navigation retain their existing behavior.

## Files and reproduction

`src/creative-trends.js`, `src/creative-trends.css`, `src/data/creative-trends.js`, imports/renderer in `src/main.js` and `src/case-slots.js`. Production plate `assets/plates/creative-trends-wall.png`; two responsive WebPs and provenance sidecars under `public/images/`. Four videos and twelve extracted frame WebPs are in `public/media/creative-trends/`.

`python -X utf8 tools/download_creative_trends.py` uses the checked local yt-dlp environment and saves originals under ignored `.impeccable/cache/creative-trends/`. `python -X utf8 tools/prepare_creative_trends.py` uses FFmpeg, FFprobe and Pillow to encode, extract/inspect frames and synchronize hashes. Public Pexels candidates were unavailable through yt-dlp/CDN, so actual Mixkit sources were used. No login or user browser session was accessed.

## Verification

Nine profiles: 2525x1185, 1670x941, 1366x768, 1101x700, 1366x600, 1100x800, 768x1024, 390x844 and 320x740. Thirty-six clip states checked for horizontal overflow, explanation/statistics overlap, panel overflow, selected source, no autoplay and preserved page position. All eligible desktop boards clear the header and fit inside the viewport. Twenty-nine behavioral checks cover frequency calculation, filtering, selection, storage persistence/failure, keyboard navigation, actual play/seek, error recovery, source dialog, pause on exit, no automatic resume/page movement and one-wheel next-case navigation. No browser runtime errors occurred. Evidence: `.impeccable/review/creative-trends-qa.mjs`, `creative-trends-qa.json` and profile screenshots. Build and UTF-8/whitespace checks are recorded in the final verification.
