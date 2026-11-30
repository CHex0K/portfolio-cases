# Telemetry case detail: project scheme

Case-15 adds its own native process infographic to the shared wide detail dialog. It uses the single shared heading «Схема проекта». Original case paragraphs, team contribution and qualified scenario remain unchanged on the left; the diagram sits on the right and stacks below on narrow layouts.

The diagram follows the actual project description: incoming telemetry tables, joining the original tables, preparing features, an ensemble with different gradient-boosting settings, comparing characteristic states, investigating feature importance and work logs, and selecting episodes/indicators for inspection. It does not add model brands, prediction probabilities, diagnostic causes, production accuracy or an API footer.

The numeric table, complete 48-point temperature trace, highlighted 08:30–08:36 period and peak values reuse the existing synthetic tractor example in src/data/demo-data.js. The peak is 107 °C at 08:33, with 1976 rpm and 66% load. These are prepared illustrative observations already used by the chapter, not live ensemble predictions. The browser does not train or run the documented ensemble. No new numerical claims about measured project impact are introduced in the diagram.

Implementation: src/case-telemetry-process.js and src/case-telemetry-process.css, selected by case-15 in src/dialog.js and styled with the established shared layout, heading, icons and connectors. The agricultural chapter, source documents and image-generation history are untouched. No new generated raster is required.

Verification: 109 browser checks across 1920x1080 dark, 1440x900 light, 1280x800 dark, 1024x768 light, 390x844 dark and 320x740 light. Checks cover original paragraphs and team attribution, exact shared heading, telemetry inputs/output agreement, complete finite chart geometry, documented ensemble/log stages, no horizontal clipping, responsive placement, closing/reopening and distinct video/documents diagrams. No browser errors occurred. The production build passed with the existing bundle-size advisory. Actual viewport and full-diagram captures are synchronized in assets/case-telemetry-process.json.
