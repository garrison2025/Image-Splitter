# SliceStudio / Image Splitter
V1.3 implementation preview. The initial repository was empty. The main branch is intended for Cloudflare Pages preview deployment; this is not a production launch.

## Local and Cloudflare
- Node 24+; npm install; npm test; npm run build; npm run build:editor.
- Preview separately: npm run preview:site (4173) and npm run preview:editor (4174).
- Configure two Cloudflare Pages static projects from this repository, with build commands npm run build and npm run build:editor, output directories dist and dist-editor. Set PUBLIC_EDITOR_ORIGIN on the main site to the exact HTTPS editor origin. Set SITE_ORIGIN to the eventual canonical origin. Never use the same origin for an ad-enabled main site and a private editor. Neither preview project should be indexed.
- This branch uses no server, paid API, database, Workers or subscription. No ad scripts are included.
- Run npm run check:seo and npm run test:browser after both builds. See docs/RELEASE.md for unfinished acceptance gates.
- Do not use the public repository for raw Semrush exports. Derived keyword-to-route mapping is in src/data/keyword-map.json.
