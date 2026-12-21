---
"@malobre/bihan": minor
---

Package is pure TS, no bundling or transpiling is done.

Subpath exports now point directly at `.ts` sources instead of built `.js`
files, so subpath imports change extension, e.g.
`@malobre/bihan/handlers/filter-method.ts`.
