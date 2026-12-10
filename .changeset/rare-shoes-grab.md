---
"@malobre/bihan": patch
---

Pipes terminated by a final handler that returns `void` or just the context now
resolve to the correct response type (`Promise<undefined>`) instead of leaking
`void` or the context into the pipe's type.
