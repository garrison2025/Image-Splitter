# UI research (2026-12-06)
Official source review, not a signed-in interaction audit:
- Linear https://linear.app/now/behind-the-latest-design-refresh : reduce borders and visual noise; consistent neutral surfaces.
- Figma https://help.figma.com/hc/en-us/articles/30925881896727-FD4B-Navigate-Figma-Design-files : canvas and separate panels; avoid excessive tool chrome.
- Adobe Express https://helpx.adobe.com/express/web/arrange-layers-and-pages/layers.html : layer ordering and locking; use only where relevant.
- Squoosh https://github.com/googlechromelabs/squoosh : local processing; clear result and original comparison.
Original design: restrained light surfaces, indigo primary controls, dark editor alternative, checkerboard canvas. Screenshot and touch/keyboard validation remain release gates.

## Motion polish
- Linear March 12 2026 refresh: https://linear.app/changelog/2026-03-12-ui-refresh — consistent chrome, calmer focus and scanability.
- Apple motion and feedback: https://developer.apple.com/design/human-interface-guidelines/motion and https://developer.apple.com/design/human-interface-guidelines/feedback/ — state feedback and respect for reduced motion.
- Adobe Express June 2026 canvas HUD: https://community.adobe.com/announcements-327/what-s-new-in-adobe-express-may-highlights-1629086 — contextual canvas controls, not an animation library.
Implemented local CSS state animations (140–480 ms), bounded 36 real tile previews, drag target feedback, determinate per-file tile/PDF progress, requested-download toast, theme preference only, reduced-motion override. No external dependency, no persistent image storage. Actual screenshots and browser interaction remain QA gates.
