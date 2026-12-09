---
"@malobre/bihan": patch
---

The return type of a terminated pipe no longer includes `undefined` when the
terminating handler can't return it, and `route()` no longer leaks the internal
`NoMatch` symbol into its public return type. Runtime behavior is unchanged.
