# Remote source for the tagging video

- Source: the user uploaded the existing MrBeast MP4 to Google Drive, file ID `1WE7UtAj2_xu7mWN5wbxGiFJsV53nczpD`, to avoid GitLab's regular-file size limit.
- Delivery: Google Drive is the build-time source. `predev` and `prebuild` verify the local file or download it before Vite runs. The player still receives its original same-origin media path.
- Reason: anonymous HTTP range download succeeds, but a fresh Chrome context blocks direct Drive video playback with `ERR_BLOCKED_BY_ORB`. A preview iframe would lose native playback/time synchronization.
- Integrity: expected size 176967876 bytes and the original SHA-256 are checked before publishing. HTML responses, incomplete downloads and mismatched content fail the build. Partial files are removed; differing local media is preserved.
- Version control: the MP4 is ignored and removed from the current index; its full original local copy remains. Existing historical Git blobs are unchanged and still need separate handling before a Free-tier push.
- CI: `.gitlab-ci.yml` uses Node 22, `npm ci`, `npm run build` and `pages.publish: dist`. Fast ZIP settings preserve video Range support. No deployment has been performed.
- Verification: mock response/error/cache checks, an anonymous full Google Drive download with matching hash, and native playback, seeking, class sync, unclassified segments and 5 percent initial volume in three viewport profiles.
- Provenance: `assets/video-tagging-drive.json`.
