# Video metadata entities — case 11

The user requested a finished design for entity extraction from Rutube video titles/descriptions, with GPT Image assisting the visual design. This replaces `case-11 / #video-entities` in the additional-case group; the source dialog and stable address remain. Fifteen visual cases and 32 text slots cover all 47 source cases.

## Visual direction

The assistant selected a contemporary annotation light table within the delegated design scope. It is not an explicitly user-approved reference. A deep desaturated cobalt work surface holds a front-facing metal/acrylic frame, stacked blank paper, three colors of indexing tabs and a graphite pen. Its uniform blank center contains native HTML text and controls. The left project introduction explains people, organizations and places without advertising slogans or invented business metrics.

One built-in GPT Image call produced the 1536x1024 original at `assets/plates/video-entities/frame.png`. The full exact prompt and SHA-256 hashes are in `assets/video-entities.json`. The 117,802-byte `public/images/video-entities-frame.webp` is a format-only conversion at quality 92. CSS nine-slice coordinates are top 92, right 104, bottom 124, left 92. The generated output remains preserved at its default Codex path as well. No generated UI text or statistics are used.

The source and result panes use dark neutral type, fine rules and quiet surfaces. Apricot marks people, cyan marks organizations, and sage marks places; text labels accompany color. Native tabs and underlined category filters avoid a dashboard of decorative badges. The image and interface retain their colors in both themes. Desktop composition fits one viewport from 1101x700; shorter windows retain normal scrolling. At 1000px and below the intro stacks, and at 640px and below source and results stack inside a naturally growing physical frame. Short phone selector labels retain the full accessible name.

## Data and factual limits

The original case describes participation in a team project, NLP tools and rules, BIO training-data preparation, prediction and evaluation by class. Its result is a qualified arithmetic scenario, not a measured production outcome. Those source paragraphs remain unchanged in the existing dialog.

The three video records are authored examples about Moscow, voice assistants and space history. They are not fetched Rutube records or outputs from the original project. Example names, descriptions and PER/ORG/LOC classes illustrate the workflow, not the original dataset or confirmed taxonomy. There is no provider request, model service, backend, free-text detector, fabricated confidence/accuracy or extra media player. The user prohibits new on-page mock/demo/conditional-data disclaimers; provenance is retained here without adding those qualifiers to the interface.

Exact prepared string variants establish evidence spans with Unicode-aware word boundaries. Overlaps and entities lacking evidence throw explicit errors. Moscow/Moskve, canonical personal-name variants and repeated location mentions are grouped. The three examples contain 6/4/5 canonical entities and 9/7/8 mentions. Counters are computed from spans. BIO tokenization preserves field/start/end offsets, emits one B tag per occurrence, continues multiword mentions with I and assigns O elsewhere. This is a transparent local prepared example, not runtime NER inference.

## Interaction and access

Record selection updates source text, canonical rows, counts and BIO labels. Category selection filters the canonical list. Selecting either a source mention or a canonical row highlights all matching occurrences; selecting the same entity again clears it. A mention outside the current list filter restores all types so its row becomes visible. Record changes clear the entity selection and keep the chosen result view/type filter. Result tabs support arrow keys and Home/End with roving focus. Changes use `preventScroll` focus, update a polite live status and never request document scrolling. There are no timers, persistent state or automatic transitions.

The source case button opens the unchanged full dialog. The section remains part of case paging and its group navigation. Native buttons have pressed/selected states, visible focus and text labels. Desktop panes contain overflow rather than growing the section; the phone BIO table has contained scrolling to avoid an extremely long token list.

## Verification

The scoped browser/data check is `.impeccable/review/video-entities-qa.mjs`, with a JSON report and responsive captures beside it. It covers evidence offsets, canonical counts, valid BIO sequences, three records, filters, row/mention linkage, keyboard tabs, document-position stability, original source attribution/estimate, text overflow and runtime errors. Profiles are 2525x1185, 1670x941, 1366x768, 1101x700, 1366x600, 768x1024, 390x844 and 320x740. Build, UTF-8 without BOM, forbidden punctuation, asset availability and hashes are checked separately.
