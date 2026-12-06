# Advertising security decision — single-site deployment

Status: **NO LIVE ADS / ISOLATION NOT APPROVED**.

The public tool page and its /editor/ iframe share the same origin. A script allowed to execute in the parent page could access the editor DOM and local project. An iframe with allow-scripts and allow-same-origin does not isolate same-origin code. CSP script hashes, a restrictive editor meta CSP, no external script sources, and same-origin-only network directives reduce accidental script injection; they do not establish an isolation boundary against a deliberately authorized parent script.

Keep the existing single Cloudflare Pages project and canonical public domain. Never paste a third-party ad script into the tool shell, editor, shared layout or tag manager. The current build generates SHA-256 allowances for its own inline scripts, rejects external script URLs and inline event handlers, and verifies the actual deployed CSP. These safeguards are for the ad-free configuration only.

Possible future option, subject to provider terms and explicit review: a provider-approved isolated advertising frame with no ability to access parent DOM or user files, with restrictive sandbox and narrow message interface. A same-origin ad frame that is allowed same-origin scripts is not isolation. Many ad products require capabilities incompatible with a restrictive sandbox; do not work around platform restrictions or assume approval. If a safe permitted frame is unavailable, leave ads disabled until a genuine origin boundary is approved. A second hostname is not necessarily a second deployment, but is outside the current user-approved single-address experience.

Before activation require: provider-approved integration method, isolated browsing context, adversarial DOM/clipboard/project/network checks, consent and regional privacy review, accurate policy disclosures, no file upload, real device/browser verification and an approved publisher account. No ads.txt entry until the actual authorized seller relationship is confirmed. No live ad account or third-party code has been configured.
