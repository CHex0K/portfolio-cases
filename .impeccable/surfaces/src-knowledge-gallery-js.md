---
version: 1
slug: "src-knowledge-gallery-js"
primary_target: "src/knowledge-gallery.js"
related_targets: ["src/knowledge-gallery.css"]
---

# Knowledge chapter — Archive Desk

Mode: Experience. Local redesign of the Living Archive presentation, preserving the authored «Контекст» prototype, factual case copy and normal browsing.

## Direction contract

THESIS: A large usable document-search screen becomes the face of an archival folio. Paper, fabric and the source sheet form one coherent desk instead of unrelated decoration behind a card.

OWN-WORLD: Slate-blue bookcloth, warm ivory paper, restrained brass clips, Manrope Cyrillic and one lime case action. The approved material scene remains dark in either site theme; product captures retain their fixed readable light surfaces.

STORY: Browse the archive, inspect the source fragment and see its cited answer. Preserve three manually selectable scenes, native enlargement and the working prototype. Eligible desktop scrolling can still advance the existing bounded story; no timer, wheel trap or live model.

FIRST VIEWPORT: Compact introduction at left, dominant straight screen inside a thin cloth folio at right, layered paper extending only beyond the frame. One brass clip caps the folio. A separate clipped source sheet sits below the introduction without covering UI. Three scene controls and two actions share the quiet footer. A factual proof row closes the section.

FORM: User selected the exact Archive Desk comp `.impeccable/mocks/knowledge-integrated/archive-desk.png` on 27 November 2026. This is the existing material-diorama world, inherited seed c96ee18f. Comp-led implementation; no new identity round.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Translation constraints

Preserve all 47 cases, original case proof/contribution, other five chapters, video manual playback/5% volume/NDA copy and the prototype's existing features. Regenerate native captures at a wider aspect ratio to match the approved viewport, without rasterizing new controls. The comp shows the answer while underlining Archive: correct this inconsistent active state. Keep the existing archive-first story; compare the approved answer moment using the real Answer control. Retain one source quote from the existing synthetic document. Interface text remains native prototype text; material imagery is separately regenerated, never shipped as comp crops. On phones, stack the introduction, readable product artifact, controls and source sheet; provide contained panning/enlargement for product detail. No marketing slogans.

## Implementation record

The approved exact comp is corroborated by `archive-desk.json` (`approved: true`, 2026-11-27). The earlier Living Archive crescent is superseded; its raw history is retained and its obsolete shipping WebPs removed. `src/knowledge-gallery.js/css` implement the current folio, exact audience excerpt, three native product views and fixed dark scene; the authored prototype stays light. Its compact desktop CSS and exact source mark preserve the information and features while supporting fresh captures. `src/render.js` changes only the knowledge contribution line break; other worlds and all 47 source cases are preserved.

Independent GPT Image folio (clean desktop 1613×975; original phone border 1614×975), foreground clip (1821×864) and source-paper (1134×1387) materials use exact prompt files in the current mock directory. A permitted clean 30×40 approved-ground sample is mirror-tiled to 60×80. The desktop folio uses `knowledge-folio-clean-prompt.txt` to remove baked brass, retaining the single separate foreground clip. Its original input is preserved as `assets/plates/knowledge-folio-border.png` with `knowledge-folio-prompt.txt`, and separately supplies the phone border-image with one baked clip. Desktop and phone-border WebPs intentionally differ; the foreground layer remains hidden <=900px. Source text remains native HTML; product UI pixels are actual browser captures. Six native PNGs at DPR 2 cover 1280×760 desktop and 390×880 full-page mobile. Twelve public derivatives are three full/1440w/640w desktop sets plus three mobile captures, all with provenance.

Desktop source clearance and extra flow padding protect the introduction and proof. The 2000px container cap keeps folio display below its native raster resolution. At <=1100px the scene stacks; at <=900px real mobile product screenshots scroll within the raster frame, retaining all original content. Answer starts below the product nav. Normal scrolling progresses only where the measured frame fits; otherwise manual tabs and native zoom remain. No timer, wheel trap or automatic media playback is added.

Evidence: `.impeccable/review/knowledge-desk-qa.json` (68 checks, 16 light/dark layouts, zero errors), `knowledge-desk-product-captures.json` (six capture profiles), and one `knowledge-desk-detector.json` run (0 primary, 28 advisory scoped token declarations). The documentation pass does not rerun the detector. Initial finish review requested foreground brass-clip visibility and quiet separators/contribution placement. Both corrections are applied: an independent full brass face/contact shadow is in front of the screen above 900px; fine desk rules divide desktop actions and contribution, with the contribution near x1017 at 1586px and 16px type. Stacked layouts retain natural flow and omit those rules. All required captures were refreshed; final build exits 0 (34 modules, 287ms), and provenance scan records 130 rasters / 0 missing. Final scoped verdict: `ship` for the scored fixes and inspected regressions, not a new whole-surface audit. Brass face/shadow, header clearance, separators/contribution and duplicate cleanup are Resolved; ten captures remain valid without cleanup-induced regressions. The initial review and verdict history remain preserved. See `knowledge-desk-documentation.md` for reconciliation and the separate finish review/verdict.
