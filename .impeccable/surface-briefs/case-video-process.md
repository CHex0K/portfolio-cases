# First case detail: service process

The user requested an informative diagram on the right side of the first project's detail dialog. This is an additive view of case-01, not a change to the project facts or the interactive TV/tablet chapter.

The wide dialog uses two columns: original narrative on the left and a native HTML/SVG service diagram on the right. At 1150 CSS pixels and below, the diagram follows the narrative in a single column. The sticky close bar and existing dialog history, copy-link and focus handling remain in place. All 47 projects now share the wide layout with their own diagrams. The three bespoke diagrams remain alongside 44 additional authored definitions.

The information architecture follows src/data/cases.json: advertising video input, speech transcription, on-screen text recognition, logo/object detection, signal fusion, a result card with 40–50 business attributes. The extra API/analytics footer is removed at the user’s request. No model names, accuracy figures, production latency, queues or infrastructure guarantees are invented. The example poster and three concrete output fields come directly from src/data/apple-video-demo.json and its existing media asset. All source wording and the existing qualified estimate remain unchanged in the narrative.

The diagram uses semantic headings, channel lists and a result definition list. SVG connectors/icons are decorative. Muted copper, blue and olive distinguish the three signal channels; the result uses the same quiet olive accent. Typography and rules adapt to the site's theme. Source text is selectable, responsive and accessible, with no rasterized labels, new AI-generated imagery, middle-dot text or arrow characters in button/link labels.

Source: src/case-video-process.js, src/case-process-shared.js and src/case-process.css, composed by src/dialog.js and imported by src/main.js. Provenance: assets/case-video-process.json.

Browser verification completed 88 checks across six size/theme profiles: 1920x1080 dark, 1440x900 light, 1280x800 dark, 1024x768 light, 390x844 dark and 320x740 light. Checks verify original project paragraphs, diagram/output content, no clipping or missing images, right-hand/stacked placement, modal close/reopen behavior, and the shared modal layout when switching to other cases. The current all-case suite supersedes the earlier unchanged-layout check. No browser errors occurred. Screenshots are actual Chrome renders; full diagram captures are retained alongside viewport captures. The production build passed with the pre-existing bundle-size advisory.

All project process diagrams use the single shared heading «Схема проекта» from renderProcessHeading; no eyebrow or case-specific headline is added. This convention is recorded in AGENTS.md.
