# Personal introduction, Digital Zoom

- User-selected direction: Digital Zoom combined with persistent binary skin, pointer response and a cinematic transition to the first case.
- Sequence: giant digits, camera pullback, increasingly dense colored portrait samples, a clear hold on the binary portrait, then the native high-resolution photo and readable HTML. Duration 2.9 seconds, automatic playback once per session. A visible «Повторить вступление» control restarts it. Original supplied support photos remain.
- Interaction: digits drift and repel from the cursor, then ease back. Face opacity stays lower. Existing photographic parallax remains.
- Handoff: binary particles align into horizontal rows while a theme-matched reveal and film ribbon introduce the advertising and marketing hub.
- Navigation: wheel, touch, focus and navigation clicks preempt or end the intro. Deep links skip it. No scroll locking or automatic case changes.
- Rendering: local Canvas 2D, pre-rendered glyph atlas for materialization, actual portrait sampling, capped backing-store size and bounded particle count. No runtime dependency or network service added.
- Lifecycle: pause outside the viewport, in hidden documents and behind dialogs. GSAP media conditions and native preference events synchronize reduced motion. Native text/photos remain usable without canvas or on decode failure.
- Responsive: one viewport on normal desktops; natural stacked flow on phones/tablets and short landscape screens. Body text stays at least 16px. Both themes supported.
- Verification: nine static layout profiles and the personal-hero motion regression, plus six timed intro captures, session replay prevention, cursor rendering, early wheel/keyboard interruption, delayed-photo interruption, repeated preference changes, offscreen/modal pause, no-canvas fallback and direct linking. Exact results and hashes are in `assets/personal-hero.json`.
- Image history: the existing built-in GPT Image cutout and its exact prompts are preserved; no new generated portrait replaces it.
- Scope: local preview only; source cases unchanged.

The final intro and idle frames share the particle renderer: symbols emerge from the same lattice during the photo reveal and gradually gain drift. Canvas cover opacity and native photo opacity are compensated as a single visible reveal. Endpoint continuity checks in three viewport/theme profiles verify stable photo/text opacity, matching photo positions and no abrupt canvas particle-density change. See `.impeccable/review/binary-hero/continuity.json`.

The user removed the entire global header, including identity, navigation, theme toggle and contact action. Hero top spacing and anchor offsets no longer reserve its height. Contact and return-to-top links remain in the footer.
