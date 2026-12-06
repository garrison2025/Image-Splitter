# V1.3 release state — preview implementation
- Scope: 32 planned static product routes (25 EN + 7 ES), 326 derived keyword-to-route/section/test mappings. This is a code mapping, not 326 tested SEO features. The raw commercial dataset remains private.
- Implemented code: separate Astro shell and React/Vite local workspace; basic grid, fixed tiles, diagonal and polygon, guide dragging, selected output, local batch, ZIP, PDF, GIF frame extraction and animated tile encoding, composition, dimensions, color, crop, resize, perspective, social custom dimensions; sample and JSON settings, theme controls.
- Known incomplete or unverified: per-file rule overrides and retry, true worker/streaming memory control, frame loop/disposal fidelity and time-range selection, full platform simulations and verified presets, transparent sprite trim, individual layer controls, crop/perspective draggable handles and rotation, proper cross-tool non-destructive chain rather than retaining original file, pixel-level and mobile physical test suite, complete SEO section anchoring, original per-page examples/FAQ and full Spanish error copy. Public metadata is the V1.3 planned metadata; the preview UI discloses unfinished work.
- LOCAL: not independently built in the current offline environment.
- GITHUB: branch commits; CI workflow provides build, numerical tests and browser smoke tests; inspect actual outcome before merge. No dependency lockfile yet; generate and review lock before production.
- CLOUDFLARE: not configured, no live URL confirmed.
- SEO_LIVE: noindex on both builds; no sitemap or production canonical/hreflang deployment, Search Console unconfigured.
- ADS: no ad scripts, no publisher ID, CMP or consent configuration. Isolation must be verified across two origins before ads are ever enabled.
- No domain purchase or GO recommendation. Research gate remains PENDING_NEW_ENTRANT_VALIDATION.

## Subsequent preview changes
Added a parameterized crop/color chain replayed from original source, geometry overrides per input, partial batch failures and retry input selection, synchronous original sample generation, related links and FAQ markup. These are implementation changes pending independent browser tests; batch preview/reorder override persistence, worker memory and full chain undo remain open. CI at dc7859ec: both builds and geometry tests passed; dependency audit zero vulnerabilities; grid ZIP passed; route assertion (HTML entity encoding), sample PDF and Spanish mobile failed. Re-run after fixes.

- CI 01b9361f / run 47581389664: all existing four browser smoke tests, both builds, geometry tests and production dependency audit passed. New changes add 43 intent-specific content anchors, image header preflight, async ZIP and cross-origin DOM check; these require a fresh run. No production gate is marked complete.

- CI d71b3542 / run 47581660374 passed all five browser tests, both builds, SEO anchors and production dependency audit. Subsequent implementation: source-loop parser, GIF time clipping/speed/loop UI, frame playback, sprite transparent trim with source-offset metadata, profile/grid and carousel previews with reverse export numbering. These require fresh tests. Real social platform layout verification and GIF disposal/alpha fidelity across a broader fixture set remain open.

- Added transferable cropped bitmap Web Worker encoding for ordinary grid/polygon tiles with serial queue, termination on cancel, and fallback when Worker/OffscreenCanvas is unavailable; canvas allocations now enforce device-sized pixel caps. Worker coverage is not the full V1.3 worker architecture (color, GIF, PDF and sprite work still partly main-thread). Added odd-pixel downloaded PNG check. Pending new CI.

- CI 5170b180 / runs 47582028252 and 47582032646 passed. Reviewed actual desktop and mobile screenshots: desktop canvas top clipped; mobile requires long scroll. This update adds poster orientation/ratio and sheet assembly previews, a 50 mm calibration marker where margins permit, reorder-preserving batch rules, v2 settings files containing edit chain (no images), and desktop canvas layout adjustments. New tests verify preview and crop-chain PNG dimensions. Physical printing and Safari remain external gates.

- Added GIF decoded-header/buffer/frame guards, background disposal handling, explicit transparent palette entries, built-in GIF sample, and real uploaded GIF/PNG sprite export fixtures checking output dimensions, frame delays, loop and alpha, and metadata offsets. Need CI confirmation; not a universal GIF fidelity guarantee.

- CI b57172a9: both static builds, numerical tests and audit passed, 8/10 browser tests passed. GIF and sprite tests reached upload but timed out selecting controls because implicit select label includes option text. Explicit accessible names added; actual output assertions retained. Main is for noindex preview deployment only; production gates remain open.

## Single Pages project revision (user requested)
Main and editor now share one origin, with editor at /editor/ packaged into dist by the build. PUBLIC_EDITOR_ORIGIN removed. Same-origin iframe is not a security isolation boundary; strict first-party-only resource policy and no ads remain mandatory. Former cross-origin gate explicitly deferred to future advertising work; never claim it passes under same-origin architecture. No production index release or domain purchase. New integration CI pending.

- Single-project CI eee14218 passed. User's deployed screenshot shows correct editor but prominent nested scrollbars. UI refresh changes the shell hierarchy, workspace sizing, desktop scroll containment, sidebar control sizing, mobile iframe sizing and grouped content. Added a desktop no-outer-scroll regression test. No changes to tool count, processing engine, noindex or advertising policy. Visual confirmation and CI pending.

- CI 4ec33d71 passed (47585007248), live single-project main/editor URLs verified. New changes add source-space crop and perspective selection handles, result toggle, and 32 original illustrative SVG diagrams (not screenshots or measured outputs) tied to existing worked examples; unit, SEO asset, and browser crop download tests added. Perspective drag and actual deployment verification pending. No route expansion or advertising changes.

- CI fe482e53 passed (47585499193). Motion update: new original SVG import art, entrance/hover/state microinteractions, drag feedback, bounded local tile thumbnails, selected styles, real per-file/PDF progress, download-request and ZIP notices, persisted theme preference, reduced-motion CSS, and new browser test. No route/deployment/ads changes. New CI and live visual check pending.

- New UI navigation update: categorized native tool selector, accessible searchable native-dialog palette (Ctrl/Cmd K), keyboard undo/redo outside input fields, compact mobile settings/output panel switch, and grid pointer coordinate correction for object-fit letterboxing. New mobile regression test verifies tool change retains source and exports two pieces. Existing independent layer controls still open; CI and visual verification pending.

- CI 3b873e6c: 14/15 browser tests passed, including real tile previews, reduced motion, theme persistence and requested-download toast. Build/unit tests and production audit (0 vulnerabilities) passed. Crop test failed before reaching its canvas: archived Playwright trace reports mouse start Y=-242 and end Y=-42. The updated test scrolls the iframe/canvas into view, validates actual viewport coordinates, then performs the original pointer and PNG assertions. Not yet a verified pass.

- Brand commit 421a68e9: build, asset checks, 15/16 Chromium tests and production audit (0 vulnerabilities) passed; mobile tool search timed out. Studio v3 adds mobile dialog placement, independent overlay layers (visibility, lock, blend, position/rotation/scale/opacity, order), viewport-only 25–400% zoom, explicit pointer pan and fullscreen/focus fallback, synchronized dark theme, 25 original tool SVG icons and shared responsive cards. Browser tests added; actual device and full visual verification pending. No routes or deployment changes.

- Additional touch and verification: two-pointer pinch zoom, nonpassive Ctrl/Cmd-wheel handling (does not zoom the browser), viewport reset clears gesture state, layer export test compares actual decoded RGBA pixels when hidden/shown, and all 32 tool routes have an icon asset check. No claim of real iOS/Android device testing or fullscreen support on every browser.

- CI a24b8c88 / 47588057693 passed. Direct overlay layer positioning, rotated hit-testing, selection outline (preview only), thumbnail list, keyboard nudge, reorder controls, main-site theme toggle/sync, and Escape fallback implemented. Added numerical and Chromium tests; real touch-device and visual QA still required.

- Preserved full numeric position precision for one-pixel keyboard nudges (rounded only the displayed number), cleaned gesture state on lost pointer capture, and added large-source precision regression coverage.
