---
"@malobre/bihan": patch
---

Routes now supports union-typed seed data, so passing something like
`{ a: boolean } | { b: boolean }` gives you a union of contexts.
