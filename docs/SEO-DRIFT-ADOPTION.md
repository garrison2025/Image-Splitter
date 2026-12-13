# Shared SEO Drift adoption

Reuse the existing exact-commit deployed diagnostic and approved routes only. Existing main-build/dispatch workflow compares a reviewed PASS baseline at tests/seo-baseline.live.json using the unchanged Starter comparator at 6c2417bf5dc6facda0741da51ed9e6a694008887. No extra crawl, schedule, release gate, feature or index policy. No baseline supplied. The existing separate hostname and crawler diagnostics remain independent; HTTP observations do not establish actual indexing. Language and alternate links are captured from the rendered HTML.
