# Google Drive video players

Replace the site's native video playback with public Google Drive preview iframes, as requested after publication. Apple, NASA, the PRIME excerpt, three TikTok references and the two prepared camera excerpts are uploaded to the task-specific video folder. MrBeast and the feedback walkthrough retain the user's existing public files. Camera uploads use the prepared camera-only excerpts, not the original screen recordings with editor footage.

The shared player loads only in a visible case, switches sources with the selected example and unloads when leaving, hiding the page or opening project details. The original scene composition, robots, analytic content and screenshots remain. Manual scene/class selection is explicitly annotation selection. Drive does not expose a public playback API here, so the site does not pretend to synchronize a playback clock, seek, volume or play/pause state. Native controls belong to the embedded player. Trend feed images and reaction animations remain without local video decoders.

The build no longer downloads the large MP4 from Drive. A build-only plugin verifies its output directory and excludes copied MP4/MOV/WebM files; local originals, preparation tools and historical manifests remain untouched. Source case narratives and product screenshot pixels are unchanged. Public asset base-path support and existing case links remain.

Functional verification uses an explicit external-provider fixture to check source replacement, unloading, annotation controls, filters, saving and responsive geometry. Real Drive previews and anonymous playback are inspected separately. Evidence, source checksums, public IDs and publication size are in assets/drive-video-players.json.
