# GitHub Pages deployment

- Target: the existing public repository `CHex0K/portfolio-cases`, default branch `main`.
- Publishing: `.github/workflows/pages.yml` builds with Node 22 and uploads only `dist` to the official Pages deployment action. The source path comes from Configure Pages metadata.
- Media: the existing prebuild hook restores and verifies the full MrBeast MP4 from Google Drive before Vite copies it into the deployment artifact.
- Base path: Vite receives `PUBLIC_BASE_PATH`. Normal local development remains at `/`; GitHub project pages use `/portfolio-cases/`. The build plugin rebases authored root asset literals in source modules, the main HTML and output copies of public prototypes. External URLs and existing prefixed paths stay intact.
- Preservation: project text, layouts, native controls, original assets, source documents and historical image prompts are unchanged. No source product screenshot text changes.
- Validation: the production build was mounted under `/portfolio-cases/`, covering all 47 cases on desktop, nine responsive scenes on laptop/phone, four standalone products, direct links, clipboard URLs, media metadata and the resume. There were no unprefixed local requests, local HTTP errors or JavaScript errors.
- Release state and evidence: `assets/github-pages.json`.
