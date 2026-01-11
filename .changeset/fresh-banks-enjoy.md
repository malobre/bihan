---
"@malobre/bihan": patch
---

`filterURLPattern` now caches compiled `URLPattern` objects by a string key
instead of by object reference, so equivalent patterns share a single cache
entry instead of recompiling on every request.
