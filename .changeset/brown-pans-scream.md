---
"@malobre/bihan": patch
---

The return type of a nil pipe (created via `createPipe()` with no handlers)
and of `branch()` factories that never call `.pipe()` now correctly resolves to
`Promise<undefined>` in `intoHandler()`, instead of a `never`-contaminated type.
