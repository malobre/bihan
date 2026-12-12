---
"@malobre/bihan": patch
---

**WHAT:** Allow `undefined` as part of the union of allowed route context data types.

**WHY:** Previously, `createRouter`'s `TCtxData` generic was constrained to `object`, so a union like `{ user: User } | undefined` was rejected even though passing `undefined` context data is valid at runtime.

**HOW:** No action needed — this is a type-level fix only. Code that previously had to exclude `undefined` from its context data union can now pass it directly.
