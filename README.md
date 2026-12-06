# Image Splitter Lab

One static site, one Cloudflare Pages project, no account, database, external API or paid runtime. Canonical domain: https://imagesplitterlab.com. Support: contact@imagesplitterlab.com (receipt confirmed by owner).

## Cloudflare Pages — simple configuration

| Setting | Value |
|---|---|
| Repository | garrison2025/Image-Splitter |
| Production branch | main |
| Build command | npm run build |
| Build output | dist |
| Node | 24 |

No custom SITE_ORIGIN, SEO_RELEASE, PUBLIC_EDITOR_ORIGIN or PRODUCTION_ORIGIN variables. No production-promotion workflow. The domain is defined once in src/data/site.json. Use npm ci with the committed lockfile. Default builds publish approved tool pages with index,follow, canonical URLs, sitemap, reciprocal language links and structured data. Cloudflare's built-in CF_PAGES_BRANCH makes non-main preview builds noindex without user configuration. Editor, legal and error pages remain noindex. robots.txt allows crawlers; Cloudflare bot/robots settings can still affect individual crawlers and must be checked separately.

## Maintenance and checks

`npm test && npm run build && npm run check:seo` checks the static site. `npm run test:browser` runs browser regressions after build. GitHub tests main pushes and PRs and runs once per month. The follow-up workflow checks actual apex deployment and reports DNS/hostname redirects. `npm run check:deployed -- https://imagesplitterlab.com FULL_COMMIT_SHA` verifies live responses. `node scripts/check-hostnames.mjs --require-redirects` checks direct permanent redirects to the apex for WWW, Pages.dev and HTTP. Dashboard DNS and bulk redirects still need to be configured; see docs/DOMAIN-LAUNCH.md. A passed local test does not prove live deployment or actual Google indexing.

Main auto-deploys directly from GitHub; CI is a post-commit check, not a pre-deployment gate. Keep changes tested before merging. If Pages.dev still serves the same content, canonical URLs point to the apex but a proper permanent redirect is still required. Do not create additional deployments.

## Privacy and licensing

Image processing stays on-device. Main and editor share an origin; no third-party ads or scripts are approved. See docs/AD-SECURITY.md. Strict first-party script CSP, local transfer limits and runtime dependency notice checks remain enforced. No unapproved external script, ad, API or database added. Contact page protects the public email link from edge transforms. Do not publish raw keyword exports. Notice inventory is generated with each build; not a legal opinion. Search Console verification is account-side. No repeated mailbox receipt tests.

Duplicate public hostnames receive hostname-specific noindex headers until their proper 301 redirects are configured. This is a fallback, not a redirect. Contact response headers share one path block. The existing deployment follow-up records search/AI crawler user-agent HTTP probes; these are not genuine provider IP requests or evidence of indexing.
