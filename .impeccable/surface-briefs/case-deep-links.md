# Direct case links

- Request: shared case URLs open the actual case immediately, without showing the personal introduction first.
- URLs: existing section anchors such as `#video` and `#knowledge`; the detail dialog’s copy action produces that case’s section URL.
- Initial entry: a head bootstrap hides the initial document while modules render the target and fonts/scene fitting settle. Motion positions the page immediately before releasing the gate. The binary intro continues to skip deep links.
- Compatibility: legacy `#case-XX` links still open the full project dialog, with its case behind it. Closing retains the case’s section URL and position. History entries also align legacy case targets.
- Fallback: unknown and malformed hashes release the gate without throwing; a 3500ms timeout prevents a permanently hidden page if the application fails to initialize.
- Scope: 47 existing case IDs and slugs. Source facts, layouts, product screenshots and the normal home entry remain unchanged.
- Verification: fresh-document navigation, first visible frame, copied URLs, legacy dialogs, closing/reload and invalid anchors. Desktop, laptop and phone evidence is retained under `.impeccable/review/case-deep-links/`.
- Provenance: `assets/case-links.json`.
