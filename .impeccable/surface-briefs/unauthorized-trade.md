# Street-camera object detection, case 20

The native scene replaces the text slot at `case-20 / #unauthorized-trade`. All 47 source cases and the original case dialog remain unchanged. Current coverage is 18 visual scenes and 29 undecorated text slots. The visitor sees real examples supplied by the user, selects one of two recordings, plays it manually and seeks captured keyframes. The system highlights possible trading objects for subsequent review; the website does not assert that a detected object establishes an offense.

## Source and preparation

The user supplied `CARDS_demo_01.mp4` and `CARDS_demo_02.mp4` through Drive IDs `1PR6TCY0kiab82wXvxbbNeZv_b69RvO2k` and `1IrT858IODA77qciGvAwUqWeiW-asuKY4`. Metadata was read before authenticated raw fetch. Their original sizes are 23,287,834 and 17,647,602 bytes. Both complete recordings remain unchanged in `.impeccable/cache/unauthorized-trade/` and on the user's Drive. No sharing settings were changed.

The files record an editor showing camera images and the detector's existing red rectangles. Only the camera pane is included in public media. The editor and restart intervals are excluded using a single continuous excerpt from each recording: 14.00–41.35 seconds for the embankment, 22.50–41.00 for the square. The fixed source crop is x=620, y=90, width=934, height=702. No editor/code frames are used in the public footage, previews or object details. This also avoids publishing configuration visible in the editor. The public clips preserve original order and burned-in rectangles, with H.264, 30 fps, AAC audio and faststart. Output durations are 27.366341 and 18.5 seconds. The square recording includes a held result image from the source recording; it is not presented as a live feed.

`tools/prepare_trade_videos.py` prepares the excerpts, eight source captures and two detail crops. Each still records both public-player time and original screen-recording time. Detail images enlarge actual pixels surrounding an existing red rectangle. A simple red-pixel component locator prepares these crops; it is not the original recognition model and does not generate detections. Exact source/output hashes, sizes, stream metadata, times and crop coordinates are retained in `assets/unauthorized-trade.json`.

No accuracy, confidence, detection count, runtime performance or realized business benefit is invented. The full original case retains its stated contribution and qualified scenario calculation. The user's instruction against on-page demo/conditional-data labels is preserved.

## Composition

The user selected **Panoramic Console** from three built-in GPT Image concepts. Its complete selected image and exact prompt are preserved in `assets/plates/unauthorized-trade/panoramic-selected-v1.png` and `panoramic-selected-v1.txt`. A second built-in edit removed the website copy and the displayed content of all four screens, preserving the architecture, hardware, chair, desk, keyboard, joystick, lighting, perspective and monitor positions. The empty plate is `assets/plates/unauthorized-trade/panoramic-room-v2.png`, its exact edit prompt is `panoramic-cleanup-v2.txt`, and the public format-only WebP derivative is `public/images/trade-panorama-room-v2.webp`. The original outdoor-camera background and prompt remain preserved as presentation history, with their hashes in `backgroundHistory` of the asset manifest.

The native software interface is registered inside the large foreground physical monitor. Two actual supplied recordings occupy the upper wall monitors; a third screen contains a decorative native standby icon. All camera images use `object-fit: contain` and retain their original proportions. No generated street footage, generated detections or generated UI text is used in the implemented screens. The case heading, paragraph and case button are native HTML over the left wall. The removed three-step caption remains absent.

`tradeRoomLayout` in `src/data/unauthorized-trade.js` defines the plate's 1672x941 coordinate system and four screen interiors. The main screen is x=552, y=373, width=996, height=380. The stage and every native screen overlay share the same uniform cover scale; source-image proportions are never squeezed. Small perspective differences in the physical bezel are covered by the safely inset rectangular screen interior. The composition fills the desktop viewport, with natural cropping of decorative room edges on wide windows.

## Interaction and layout

The main native video starts paused, with volume 5 percent, inline playback and metadata preloading. Episode buttons in both the wall monitors and inspector change the media, title, observation, first-frame detail, poster and keyframe strip without autoplay. Pressed states stay synchronized. Keyframe buttons pause and seek the selected time. Footer time and playback status follow native events. The static detail is explicitly tied to the first keyframe, rather than being mislabeled as a live detector crop. The player pauses when the console leaves the viewport or the document becomes hidden. Errors have a direct-file fallback.

The two upper camera previews start paused, muted and without loaded media sources. Only manual playback of the main video loads and starts them. The selected preview is synchronized after seeking; the other preview loops its actual supplied source recording. Pausing, ending, leaving the viewport or hiding the document stops every preview as well as the main player. These are recordings, without live-feed, additional-camera or model-output claims. Optional preview playback failures leave the actual source poster available.

There are no automatic selection timers, document-scroll calls or automatic focus changes. Buttons have accessible labels and pressed/current states; polite announcements occur on user selection, not every playback tick. The original case dialog remains reachable through the case button.

Desktop windows above 1100px use the shared photographic coordinate system. Text in the compact interface compensates for the scene scale; the inspector has contained native scrolling where needed. At smaller widths the same controls move into a normal stacked layout, with two native wall-monitor frames followed by the large working console. Phones expose all source descriptions and controls with natural page scrolling. Decorative room imagery is subdued behind the responsive layout, while video proportions remain unchanged.

## Verification

The original layout completed 80 checks before the panoramic revision; that historical script and JSON remain in the ignored review directory. The current `.impeccable/review/unauthorized-trade/qa-panoramic.mjs` completed **93 checks across eight profiles**: 2525x1185, 2000x1024, 1366x768, 1101x700, 1366x600, 768x1024, 390x844 and 320x740. Its report is `qa-panoramic.json` and captures use the `panoramic-` prefix.

Checks cover media hashes, audio, source dimensions/time mappings, both record selectors, all eight keyframe seeks, actual main playback progression, manual 5 percent volume, wall/inspector selection synchronization, lazy/muted preview state, actual progression of both wall videos after manual start, pause and offscreen behavior for all videos, original dialog facts, slot count, absence of unwanted qualifier/middle dot/process caption, no selection-induced document shifts, no broken images or horizontal overflow, full desktop fit and physical screen registration within one CSS pixel. No browser errors were reported. The production build passes, retaining the existing large-JavaScript-chunk warning.

## Selection history

Three built-in GPT Image concepts were generated and saved under `.impeccable/mocks/trade-security-room/`. The user explicitly selected `panoramic-console.png`. The selected image and exact prompt were copied into the durable asset directory; the other concepts and their historical prompts remain in the exploration folder. The active implementation follows the selected panoramic room, rather than the earlier outdoor-camera scene.
