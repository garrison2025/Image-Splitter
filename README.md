# SliceStudio / Image Splitter
V1.3 preview, simplified single-project deployment. All 32 public tool routes and the local editor are packaged together. No external API, accounts or database.

## Cloudflare Pages
- Use one project, repository root, main branch, Node 24, build command `npm run build`, output `dist`.
- No PUBLIC_EDITOR_ORIGIN required. Editor is served at /editor/ within the same origin. SITE_ORIGIN is optional until a canonical domain is configured.
- Local: npm install; npm test; npm run build; npm run preview:site; npm run check:seo; npm run test:browser.
- No ads or third-party script execution. Main and editor share an origin, so this is NOT a cross-origin security boundary. Do not enable third-party ads in this architecture. Before monetization, design and verify an isolation boundary (a dedicated editor hostname may use the same Pages deployment with host-specific policy) or choose a proven safe alternative. Keep preview noindex until release gates close.
- Do not publish raw Semrush exports.

## Production SEO and reproducible installs

Use `npm ci` with the committed lockfile. Preview builds default to `noindex,follow` and do not publish a sitemap. Do not set `SEO_RELEASE=1` until a final custom HTTPS domain is bound, route-by-route quality evidence is recorded in `src/data/seo-review.json`, and production readiness is independently verified. Set `SITE_ORIGIN=https://your-final-domain` and `SEO_RELEASE=1` only after approval. The build publishes canonical metadata, reciprocal hreflang and sitemap URLs only for explicitly approved product routes; editor, legal and held routes remain noindex. No domain, search indexing or advertising status is implied by a build. Run `npm run build && npm run check:seo` and verify production HTTP headers before requesting indexing.

## Quality and remote deployment verification

CI checks 32 reproducible file exports, rejects unexpected external requests and upload-like requests during worked examples, tests the editor document CSP, and calculates Lighthouse medians across three runs per audited page. The thresholds are laboratory release checks, not field CWV. Run `npm run check:deployed -- https://image-splitter-a39.pages.dev/` from a network with access to the actual deployment after Pages finishes. A local build or a passed browser test does not prove deployed response headers. The editor CSP is defense in depth only; same-origin shell scripts remain capable of accessing the editor. Advertising is not enabled.
