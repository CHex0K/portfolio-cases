# YouTube Monitor — case 24

The user requested an authored scene for collecting brand videos and detecting advertising, using `https://www.youtube.com/watch?v=QjvpjXdgugA`, with PRIME, the advertised object, the interval and a player limited to that excerpt.

## Composition

The assistant selected a physical broadcast review workstation within this requested design scope. It is not an explicitly user-selected reference. Built-in GPT Image produced separate desktop and portrait plates: dark petrol studio, graphite broadcast monitor, red tally lamp, desk, drive and grounded cables. The screen is native HTML, not generated typography. Exact prompts, original paths, hashes and dimensions are in `assets/youtube-monitor.json`.

Desktop: 1659×948 plate, screen x463/y118/w1130/h586; case fills the viewport, with the native heading on the left. At ≤1100px, portrait aspect ratios or ≤650px height, copy precedes the upright monitor. Its generated portrait frame uses nine-slice borders so the real interface can grow without reducing text or stretching its contents. Source frame: 887×1774, aperture x45/y110/w796/h1350, slices 110/46/314/45.

The source dialog and the 47-case catalog remain unchanged. The rest of the marketing group retains its eight source entries; three placeholders remain after this case.

## Prepared detection and media

- MrBeast, *10 People Vs World's Deadliest Laser Maze for $250,000*, source duration 25:59.
- Selected promotional excerpt: 12:28–13:09, 41 seconds. This is the main product explanation and branded challenge introduction, not an exhaustive interval containing every PRIME appearance elsewhere in the video.
- Brand: PRIME. Object: PRIME Hydration, a hydration drink; not the caffeinated PRIME Energy product.
- Evidence cues: product packaging at 12:37, brand founders mentioned at 12:52, branded challenge at 13:03. Thumbnails come from the actual source, not generated stills.
- Verified against downloaded Russian source captions and real moving footage frames. Caption text is not reproduced as a transcript in the UI. No model or detection service runs when visiting the site. This is the requested prepared result, not a claim of a live backend or measured detection accuracy.
- `yt-dlp` fetched only 12:15–13:15 for preparation. `ffmpeg` trimmed it to 41 seconds, encoded H.264/yuv420p + AAC and enabled faststart. Only the excerpt and four WebP stills ship in `public/media/youtube-prime/`; raw source metadata, captions and context stay local and ignored.
- Manual play, 5% initial volume, native playback/fullscreen controls, no caption tracks or subtitles over the video. Absolute-source clock supplements the native excerpt clock.
- Evidence buttons seek and play within the excerpt; the full-video timeline returns to its start. The file itself ends at 13:09, so it cannot continue into the rest of the source video. Replay returns to 12:28.
- Pause on section exit, chapter navigation, hidden document and opening the case dialog. The 1% observer threshold handles a section touching the viewport boundary with zero visible area.
- Media failure produces a visible message and retains a timestamped YouTube source link. No layout changes or page scrolling are used to reveal active cues.

## Implementation and verification

`src/youtube-monitor.js`, `src/youtube-monitor.css`, `src/data/youtube-integration.js`; renderer dispatch in `src/case-slots.js`, initialization/style import in `src/main.js`. `tools/prepare_youtube_monitor.py` only encodes/resizes plates, records hashes and writes exact prompt sidecars.

Local Chrome checked 1671×941, 1366×768, 2525×1185, 1101×700, 390×844, 320×740, 1100×800 and 1440×650. All media loaded, no horizontal overflow, no clipped viewer/footer and no runtime errors. Narrow or short windows retain natural vertical flow; the sidebar has a contained scroll fallback on exceptionally compact desktop frames.

Behavior verified: actual playback advances, manual pause, three evidence seeks and active markers, reset without page movement, end and replay, source-dialog pause/Escape, one-gesture next-case navigation with media pause, and failed-media feedback with source fallback. Report and screenshots: `.impeccable/review/youtube-monitor-qa.json`, `youtube-monitor-final-*.png`. Build and whitespace checks pass.
