# Domain launch — simplified main-only deployment

Use existing project image-splitter-a39 and https://imagesplitterlab.com. Production branch main, build npm run build, output dist, Node 24. No custom environment variables or manual promotion. Default build publishes the reviewed routes; non-main previews are automatically noindex using built-in CF_PAGES_BRANCH.

## Remaining Cloudflare dashboard steps

- WWW: create proxied DNS for www and a permanent exact-host redirect to https://imagesplitterlab.com, preserve path and query. Follow https://developers.cloudflare.com/pages/how-to/www-redirect/ .
- Public Pages.dev: account Bulk Redirect from image-splitter-a39.pages.dev to https://imagesplitterlab.com, include subpaths and preserve path suffix/query, permanent 301, do not match unrelated projects or subdomains. https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/
- HTTP→HTTPS already passed the previous live root and nested query checks.
- No global path-only catch-all in _redirects: would loop on the apex.
- Disable unintended indexable preview deployments; main is production. Check any Cloudflare managed robots or AI bot blocking configuration if crawlers are intended to be allowed.

## Verify

Existing GitHub workflow checks the exact live apex build, all 32 routes, Canonical, Sitemap, hreflang, CSP, and redirects. The redirect diagnostic reports pending rules rather than claiming success. Run node scripts/check-hostnames.mjs --require-redirects for a strict host-only acceptance. Owner confirmed actual contact email receipt; no more tests. Google Search Console ownership and sitemap submission require account access. Ads remain disabled.

The main production build now adds host-scoped noindex for the exact Pages.dev and WWW hostnames, while apex pages stay indexable. This protects against duplication pending real 301 rules; it does not replace the redirects. Existing monthly verification reports status and robots header. Search and AI crawler user-agent checks report actual HTTP response and robots text, not verified bot-IP access.
