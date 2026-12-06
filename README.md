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

### Final domain acceptance (not enabled on preview)
After the final HTTPS apex domain is bound and the route review records are genuinely approved, run `npm run check:deployed -- https://YOUR-DOMAIN FULL_COMMIT_SHA --production` from a checkout of that exact commit. This mode fails closed without approved routes and the SHA. It verifies the actual HTML canonical, reciprocal hreflang, application JSON-LD, robots header and exact sitemap membership for all 32 tool routes, keeps legal/editor pages noindex, and checks aliases and 404. Without `--production`, all product pages must remain noindex, even on a custom staging domain. A successful local production fixture or a superseded workflow is not proof of live release. Separately verify HTTPS www and pages.dev redirects to the final canonical hostname, contact email, Search Console ownership, and advertising isolation before changing release settings. Never expose a production indexable copy on the Pages preview hostname.

### Release gating and privacy boundary
The Pages preview is intentionally noindex. GitHub CI is not a deployment gate for direct Git integration to main. Before production, configure the *same* Pages project to deploy a protected production branch (or approved direct-upload workflow) rather than automatically publishing every main push, disable unintended indexable previews, and promote only a specifically verified commit. Confirm actual Cloudflare project settings and final host redirects; repository documentation alone does not enforce them. The current same-origin editor must remain ad-free. No third-party scripts should be injected into its parent; no ad platform approval, separate origin, or production isolation has been verified. Normal navigation warns when files are in memory; the explicit local tab handoff or project ZIP is the recommended continuation path. The guard is best-effort, not automatic recovery.

### Production promotion (inactive until configuration)
A manual `Promote a verified commit to production` workflow accepts only the exact current main SHA and the ID of its successful quality workflow. It builds with the configured `PRODUCTION_ORIGIN`, checks real approved SEO states and 32 verified examples, and updates `production` without force. Configure the existing Pages project production branch as `production` (not main), production-only `SITE_ORIGIN` and `SEO_RELEASE=1`, preview noindex and canonical host redirects before using it. The workflow will fail closed without an origin or approvals. It does not configure Cloudflare or domain ownership itself. The existing monthly quality workflow's deployment follow-up checks the production branch and domain only when `PRODUCTION_ORIGIN` exists. No extra cron.

`npm run build` produces `dist/third-party-notices.txt` and `test-results/license-inventory.json` using the installed dependency tree and lockfile. The latter distinguishes the declared editor runtime closure from other build dependencies. Unreviewed or missing runtime notices block production builds; this is not a legal opinion or an exact final-bundle composition audit.

### Ad-free script safety gate
Build output now uses exact SHA-256 allowances for the generated first-party inline scripts rather than script-src unsafe-inline, and rejects external script URLs and inline event handlers. Local and deployed checks validate the actual script policy. See `docs/AD-SECURITY.md`. This is not cross-origin isolation: ads remain disabled. No third-party provider integration is approved or enabled.
