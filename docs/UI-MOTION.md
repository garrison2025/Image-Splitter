# UI motion and feedback acceptance

- Original SVG control glyphs use 24-unit geometry, 1.7-unit stroke, inherited color and accessible button labels. Existing tool illustration icons stay intact.
- Motion: press 100 ms, control 140 ms, import/drop 160 ms, disclosure/notice 180–200 ms, mobile inspector 220 ms; no continuous decorative animation. Real-time canvas geometry must not be animated or delayed. Actual duration and screenshots are tested in a real browser; reduced-motion disables motion.
- Notice severity is explicit at the call site. Unknown notices are informational, not success. Warnings and errors remain dismissible rather than auto-expiring; error uses alert semantics. Download requested is not a verified save.
- Native FAQ remains usable in browsers without intrinsic-size interpolation; progressive animation where supported.
- Keyboard palette: arrow keys move between filtered results, Home/End within results, Enter activates focused result, Escape closes native dialog.
- QA: existing 32-route desktop/mobile screenshot coverage, cross-engine functional tests, and additional normal-motion desktop/mobile cases. Human review of generated artifacts and production deployment verification remain release acceptance items.

- Embedded notices are positioned within the visible intersection of the host viewport and iframe. The positioning follows host scroll/resize and notification dimensions without auto-scrolling or weakening origin checks; desktop and mobile regression tests assert an actual reachable dismiss button.
