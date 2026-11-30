# Documents case detail: service process

The case-02 detail dialog uses the same two-column layout as case-01. The original narrative stays on the left. A native HTML/SVG diagram on the right separates document preparation from answering a free-form question. Narrow screens stack the full diagram below the narrative.

The source-grounded path is: PDF/PPTX input; text extraction, image OCR and recovery of logical document blocks; searchable fragments with file/page references; a separate employee question; fragment selection and ranking with access, language, year and freshness restrictions; a final answer with numbered source references. No production accuracy, latency, model names or external API footer is added.

The example question, two source summaries, original covers, slide thumbnails and page numbers reuse the existing knowledge product records for T-Technologies and Sber. The final answer is an illustrative rendering of those prepared source summaries. The original PDFs, source captures, product mockup and chapter interaction are unchanged. The new module does not call an LLM or run a search backend.

Implementation: src/case-knowledge-process.js, src/case-knowledge-process.css and src/case-process-shared.js. src/dialog.js selects the appropriate diagram by source case ID. Shared layout, labels, figure typography and connectors live in src/case-process.css. The first video's diagram reuses the connector helper and retains its own content. All 47 project dialogs now share this shell and display their own diagrams.

Verification: 121 browser checks on six size/theme profiles (1920x1080 dark, 1440x900 light, 1280x800 dark, 1024x768 light, 390x844 dark, 320x740 light), including original narrative preservation, real source summaries/page/thumbnail matches, citation numbering, four search restrictions, overflow, right/stacked placement and switching between the first two dialogs. The first-case regression suite also passed 88 checks across its six profiles; the earlier unchanged-layout check has since been superseded by the all-case coverage suite. No browser errors occurred. The production build passed with the existing bundle-size advisory. Screenshots and capture provenance are recorded in assets/case-knowledge-process.json.

All project process diagrams use the single shared heading «Схема проекта» from renderProcessHeading; no eyebrow or case-specific headline is added. This convention is recorded in AGENTS.md.
