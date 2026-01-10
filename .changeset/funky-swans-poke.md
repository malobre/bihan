---
"@malobre/bihan": patch
---

The `filter-url-pattern` handler now caches its compiled `URLPattern` instead of recompiling it on every request, so route matching is faster.
