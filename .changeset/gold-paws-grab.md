---
"@malobre/bihan": patch
---

`createContext` now preserves mutations made to the returned context: assigning
a property on the context (e.g. `ctx.name = "Jack"`) is reflected in later
`ctx.with()` calls and their derived contexts. Previously, `with` worked from
a snapshot taken at creation time, so those mutations were silently dropped.
