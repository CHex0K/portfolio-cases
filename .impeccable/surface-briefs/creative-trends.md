# Creative Wall — case 26

The user selected the Creative Wall concept and then asked to replace its stock footage with actual viral TikToks from Revid's 100M Club. This change stays within `case-26 / #creative-trends`. The source case text, qualified time-saving estimate, other chapters and 47-entry catalog are unchanged.

## Composition

The existing GPT Image plate remains a photographic charcoal wall and perforated graphite board. All cards, controls, analytical text and statistics are native HTML. Three source-video reference cards sit above the clipped analytical sheet; the selected portrait player occupies the left side. Its footer credits the author and shows source views, likes, TikTok/Revid links and the Revid snapshot date. Contain sizing preserves the entire visual reveal. Mint selection, citron filters, clips, screws and material lighting retain the chosen concept.

Desktop content remains centered beneath the fixed header. Narrow or portrait layouts use a native perforated panel and natural document flow. At phone widths the references form two columns. Below 360px the count and chart stack to keep year labels readable. Data selection never scrolls the document; the chapter has no timer.

## Footage and provenance

- Zach King, TikTok 6768504823336815877: broomstick/mirror illusion, original public TikTok-player media downloaded anonymously after yt-dlp was tried. Prepared duration 18.40 seconds, 576x1090, audio present.
- Bella Poarch, TikTok 6862153058223197445: M to the B performance. The original TikTok media was unavailable, so a public YouTube copy at `UmKIXEJq6mo` supplies the same performance. Only black sidebars are cropped. Prepared duration 10.16 seconds, 240x360, audio present; the copy's resolution is modest.
- Billie Eilish, TikTok 6894081763379924229: Time Warp Scan. A public YouTube compilation at `kZImSDY7Q_U` supplies the matching first segment, trimmed to 0–10.5 seconds before later unrelated footage. Prepared duration 10.52 seconds, 494x720, audio present.

Russian descriptions are short paraphrases checked against actual frames and motion, not generated video. Source Revid durations remain separate from prepared-file durations. Local H.264/yuv420p MP4s use faststart, original audio and 5% initial volume. Nine WebP keyframes are extracted from those files. Runtime video requests are local, without an external player or expiring CDN URLs. Full safe provenance, transforms, hashes and retired-media history live in `assets/creative-trends.json`. No login, user cookies or user browser session was used.

## Source statistics

Revid page: https://www.revid.ai/most-viewed-tiktok-videos

Public API: https://www.revid.ai/api/most-viewed-tiktok-videos?all=1

The page's snapshot is dated 2026-09-15. Views and likes are source snapshot values, not current live metrics. The public index contains 1194 unique records. The retained minimal index in `assets/revid-100m-format-index.json` stores IDs, publication dates and source content types; it excludes copied long summaries and signed media URLs.

The UI counts Revid's broad content categories: Storytelling 276/1194 (23.1%) and Lip Sync 29/1194 (2.4%). These are source formats, not the measured prevalence of the individual illusion or scan effect. The chart heading uses only the format name, as requested; Revid attribution and the snapshot date remain in the selected-card footer.

A native line/area chart replaces the three grouped bars and uses the analytical paper's available space. Nine dated observations cover every year from 2018 through 2026. It plots indexed publication counts, with no interpolation of unobserved popularity measurements. Storytelling counts are 0/2/9/25/42/43/87/61/7; Lip Sync 0/1/7/1/2/6/10/2/0. The maximum is 2024 for both source categories, with 87 and 10 records respectively. Observed publication spans are 2019–2026 and 2019–2025. The data only covers the retained Revid snapshot, so 2026 is partial and the selection is not a representative sample of all TikTok uploads. A decrease in this line does not establish a decline in popularity.

Clicking a year changes the visible numerator, denominator and computed share; “Все годы” restores the full index. Year controls support arrows, Home/End, focus indicators and accessible count labels. Highlighted chart points and the readout identify the selected year; the largest count is marked separately. Large layouts also show the first/last observed year and the year with most indexed publications. On short desktop screens the graph and count remain visible while secondary facts yield space. Flowing tablet layouts receive enough height for the graph; phone content stays in normal flow.

There is no historical view series in the Revid source. Public Google Trends access was unavailable (HTTP 429), so the chart deliberately presents dated source publications instead of fabricated popularity values. The UI labels it as publications and never claims exact trend start/end or peak popularity. This preserves the user's preference against on-page mock/sample-data notices and middle dots while keeping the plotted quantity accurate.

## Behavior and reproduction

Topic filters, manual playback, interval/frame seeks and bookmarks continue to work. A reference change pauses the previous clip and resets frequency to all years. Metadata-dependent seeks belong to the current selection only. Playback stops offscreen, on chapter change, document hiding and source-dialog opening; returning never autoplays. Save denial and media failures have meaningful fallbacks. Keyboard Left/Right/Home/End preserves document position.

- `src/creative-trends.js`, `src/creative-trends.css`: UI and behavior.
- `src/data/creative-trends.js`: inspected descriptions, timing and local media paths.
- `src/data/creative-trends-revid.js`: source facts and derived counts.
- `python -X utf8 tools/import_revid_trends.py`: regenerate counts from the ignored cached public snapshot. Add `--refresh` to fetch the public page and API again; external availability and metrics may change.
- `python -X utf8 tools/download_creative_trends.py`: verify cached audio/video or try public yt-dlp download. Original TikTok availability is not guaranteed; Zach's verified anonymous-player download remains in the local cache. No account fallback is implicit.
- `python -X utf8 tools/prepare_creative_trends.py`: prepare MP4s, frames, plate derivatives and provenance hashes.

The browser QA script is `.impeccable/review/creative-trends-qa.mjs`; its current report and screenshots accompany final verification.

## Verification

Nine responsive profiles from 320x740 to 2525x1185 passed across all 27 clip states. All eligible desktop boards clear the header and fit the viewport. Thirty-three behavior checks pass, including source links/counts, annual arithmetic/reset, source switching, filters, bookmarks/storage denial, keyboard navigation, actual playback/seek, 5% sound, error recovery, dialog/offscreen pause, idle stability and one-wheel paging. No browser runtime errors occurred.

## Upward short-video backdrop

The user requested many TikTok-style short videos flowing upward behind this case. The full-bleed background now has 10/8/6/4/3 columns by viewport width. Eleven distinct real covers are cropped from the same public Revid index, including all three foreground references. Safe cover URLs, source pages and output hashes are in `assets/trend-feed.json`; `python -X utf8 tools/prepare_trend_feed.py` regenerates local 288x480 WebPs from the ignored snapshot/cache. No generated people or remote runtime embeds are introduced.

Native decorative cards include an author, recommendation label, avatar/follow marker, like/comment/share icons and source like totals. Animated hearts and transient +1 marks are decorative client reactions: they never write to TikTok or modify the foreground source statistics. Column speeds and offsets differ; equal duplicated groups loop upward without document scrolling. Resize-based filling keeps each group taller than the entire chapter, including long mobile layouts. The existing generated board is retained; its empty wall is masked away to reveal the new feed. A local dark scrim keeps the heading legible.

At most two visible, exposed cards decode existing local video files (one on phones), muted with volume zero. Other cards use local covers. Unexposed previews are unloaded. A pause control, reduced-motion default, chapter intersection, chapter navigation, page visibility, page lifecycle and the source dialog govern all motion. Offscreen video/timers stop. Decorative content is aria-hidden and inert, with no focusable controls or live announcements. Source selection remains manual at 5% sound.

Background QA: four profiles (2525x1185, 1366x768, 390x844, 320x740), 44 checks, no runtime errors. Checks cover column coverage, upward movement without page drift, reaction appearance, muted decoder limits, pause/resume, source video settings, dialog/offscreen suspension and reduced motion. Evidence: `.impeccable/review/trend-feed-qa.mjs`, `trend-feed-qa.json` and `trend-feed-*.png`.

## Annual-chart verification

All nine layout profiles and 27 source selections pass again, with 33 existing behavior checks. Independent source-index checks validate every yearly numerator/denominator, totals, observed span and maximum (96 assertions). Twenty-seven year selections across all three references validate displayed counts, shares, active controls, reset, manual playback and preserved scroll; Home/End navigation also passes. Evidence: `.impeccable/review/trend-history-qa.mjs`, `trend-history-qa.json`, `trend-history-*.png`. No browser runtime errors.
