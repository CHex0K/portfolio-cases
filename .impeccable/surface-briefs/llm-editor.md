# Marketing LLM evaluation — Editor's Console

Mode: Experience, with an Operate comparison instrument. Source: `case-07`; route: `#marketing-llm`. A scoped extension of the established portfolio, implemented in `src/llm-editor.js`, `src/llm-editor.css` and `src/data/llm-editor-data.js`, connected through `src/case-slots.js` and `src/main.js`.

## User intent and visual authority

The user requested several blind pairwise choices between short marketing sentences followed by an LLM leaderboard, locally authored text without calling other language models, and GPT Image styling. On-page demo/mock/conditional-data qualifiers are forbidden, including relocated captions, tooltips and accessible labels. Original source title, full case facts and existing `data-case` dialog are retained.

The assistant selected Editor's Console after generating three concepts within delegated visual scope. This is not an explicit user approval. Alternatives and exact prompts are retained in [concepts.json](../mocks/llm-judge-concepts/concepts.json); [implementation-brief.md](../mocks/llm-judge-concepts/implementation-brief.md) records the implementation contract.

## Direction contract

THESIS: Make judging marketing language a tactile editorial ritual: two anonymous submissions, six decisions, then the visitor's personal ranking.

OWN-WORLD: Preserve local Cyrillic Manrope, source case copy and shared citron action. Deep sage powder-coated hardware, secondary paper trays, a broad warm ivory reading face and grounded photographic shadows stay fixed across site themes.

STORY: Read a task, compare two anonymous one-sentence answers, choose A/B or a tie six times, reveal a four-family ranking, revise an answer or restart.

FIRST VIEWPORT: The source title, invitation and case action occupy the left third; a large grounded console occupies the right. The comparison and result footer fit the desktop reading surface.

FORM: Generated hardware contains a completely blank face. Native semantic buttons, progress, question, result table and live announcements are projected into its four corners using `src/surface-projection.js`. A separate tall portrait plate supports stacked answers without turning live UI into a screenshot.

FINISH: The full finish review identified one material defect, F1 result-footer containment. The bounded fix was separately reviewed and received `ship`; that verdict scores F1, not a new full audit.

## State and content contract

The twelve sentences in `src/data/llm-editor-data.js` are locally authored and assigned to GPT, Claude, Gemini and DeepSeek labels. They are not fetched model responses. The six tasks cover coffee, team tasks, running shoes, groceries, a course reminder and coworking. All six round-robin pairs occur once, giving each family three participations; session creation shuffles rounds and sides.

During voting, only A/B labels are visible. A win contributes 1 point; a tie contributes 0.5 to each participant. Scores are derived from the current answer array, with competition ranks shared for equal totals. The leaderboard reports this visitor's selections, not global model quality or business performance. Back retains the previous choice; a revision replaces that answer without accumulating points. Restart creates a new shuffled session and clears answers. Double clicks and repeated activation keys do not skip rounds.

The instrument has no timers, model/provider/backend calls, remote requests or persisted voting data. Prepared-content provenance belongs in source and documentation and must not become forbidden on-page qualifier copy.

## Layout, type and accessibility

Desktop height is `max(720px, 100svh)`. The 1672×941 plate registers a native 1040×500 console at source corners `[[624,250],[1545,250],[1599,744],[555,744]]`. Native task and answers use 23px type, the console title 34px, and answer corners 14px. The final desktop result uses 7px row padding and 12px footer top padding; both footer buttons end at native y=480, preserving 20px below within the 500px face.

At width ≤1100px or aspect ratio ≤4/3, normal-flow copy precedes an 887×1774 portrait plate, at most 680px wide. Its registered face uses `[[66,287],[817,287],[817,1576],[66,1576]]`. Answers stack; the console supports contained vertical scrolling, keyboard access and thin native scrollbars. At ≤640px, the title is 21px, task/answers 16px, answer corners 12px, and footer buttons at least 44px tall. At 320px the face scrolls vertically to preserve readable text rather than hiding content.

Native buttons expose selection state, progress has an accessible label, and the table uses column/row headers plus a caption. A polite live region announces transitions. State changes focus the task or result heading with `preventScroll`; the existing case dialog retains focus restoration. Green 3px focus outlines with 3px offset apply inside the console; the case action uses citron. The actual CSS palette is recorded in scoped `llm-editor-*` DESIGN.md tokens and `extensions.llmEditor`; black masks control coverage rather than visible ink. No new local motion is introduced.

## Assets and preparation

Built-in GPT Image produced three concepts plus blank desktop and portrait production plates. [assets/llm-editor.json](../../assets/llm-editor.json) records exact prompts, source provenance, sizes and SHA-256 values. Full plates are `assets/plates/llm-editor-{desktop,mobile}.png`; `python -X utf8 tools/prepare_llm_editor.py` prepares four public WebP derivatives and prompt sidecars: 1672×941, 1200×675, 887×1774 and 640×1280, totaling 305,070 bytes. Original and derived files retain UTF-8 prompt metadata without BOM. Raster prompt scan: 9 files, no missing metadata.

## Verification and evidence

- [Browser QA](../review/llm-editor-qa.json): 409 checks across 1672×941 dark, 1366×768 dark, 1440×900 light, 2432×1116 dark, 390×844 dark, 320×900 light, 768×1024 dark and 1100×800 light. Coverage includes six rounds, anonymity/reveal, shared tied ranks, revision/reset, keyboard/focus, dialog, overflow and scroll position. Zero runtime errors and remote calls.
- Arithmetic: 3269 checks cover all 729 vote combinations and 50 randomized sessions.
- [Navigation QA](../review/llm-editor-navigation-qa.json): normal-motion direct `/#marketing-llm` navigation and real pointer voting at 1366px and 390px preserve page position (scroll delta 0), with no timed movement. The phone anchor uses the existing header-offset fallback.
- [Full independent finish review](../review/llm-editor-finish-review.md): one material finding, F1. [Footer fix QA](../review/llm-editor-footer-fix-qa.json): four desktop sizes have scrollHeight/clientHeight 500/500 and 20px native bottom clearance. [Scored-fix verdict](../review/llm-editor-finish-verdict.md): F1 resolved, no visible spacing-fix regression, disposition `ship`.
- Production build passed; asset UTF-8/no-BOM, hashes and prompt metadata were validated. A single detector pass raised scoped type/radius/color and mask-black advisories; actual local roles are recorded without changing the global system. Browser plugin was unavailable; local Playwright/Chrome supplied verification.

Captures include `../review/llm-editor-{1672,1366,1440,2432,390,320,768,1100}.png` and matching result captures. Pre-existing drift outside this surface is preserved.
