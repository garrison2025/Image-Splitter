# Image Splitter Lab — domain launch checklist

Canonical origin: https://imagesplitterlab.com. Existing Pages project: image-splitter-a39. Public support: contact@imagesplitterlab.com. One Pages deployment, no Worker or new paid service.

## Edge rules (dashboard, not repository)
- Use the existing project, custom domain imagesplitterlab.com, and confirm Active and valid HTTPS.
- For WWW, use Cloudflare's documented Pages WWW-to-apex redirect: https://developers.cloudflare.com/pages/how-to/www-redirect/ . Configure proxied WWW DNS and an exact-host redirect to https://imagesplitterlab.com, preserve path and query, permanent 301. Do not create a second Pages project.
- For the public Pages.dev hostname, use account Bulk Redirects following https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/ . Match image-splitter-a39.pages.dev only, include subpaths and preserve path suffix/query, no wildcard over unrelated projects; destination https://imagesplitterlab.com, permanent 301. Leave unique preview deployment hostnames noindex. Do not install a global path-only catch-all in _redirects: it can create a loop at the apex.
- Enable HTTP-to-HTTPS on the canonical domain. Preserve URL path/query.
- Contact response uses no-transform and email_off markers. If Cloudflare still rewrites it, disable email obfuscation only for the contact path with a configuration rule. Do not weaken editor CSP or enable arbitrary scripts. https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/

## Verification and release
- Existing GitHub deployment workflow reports apex, WWW, preview, HTTP redirects and MX. The strict production check requires direct 301/308 to the precise canonical URL at root and a nested path with a query. MX alone is not a mailbox receipt test.
- Configure production branch, then production-only SITE_ORIGIN and SEO_RELEASE=1 after genuine route approvals and quality checks. Set repository PRODUCTION_ORIGIN=https://imagesplitterlab.com only when production branch and host redirect configuration are ready. Preserve preview noindex. Use exact successful main SHA for the promotion workflow. Verify actual production responses before submitting sitemap.
- Search Console ownership and mailbox receipt require appropriate account access. Advertising stays disabled.

## 2026-12-06 acceptance update
Exact b9593de deployed to both hosts, contact HTML and all 32 routes passed. Owner confirmed actual email receipt. Apex HTTP→HTTPS passed root and nested query. WWW DNS ENOTFOUND and Pages.dev returned 200, so both redirect gates are still open. All 32 content reviews are approved for index eligibility, not a SERP or commercial result. Production activation still requires dashboard authorization and the exact verified release. Do not send another test email.
