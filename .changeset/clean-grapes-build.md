---
"@malobre/bihan": major
---

The builtin handlers now live under a dedicated `handlers/` subfolder instead of the package root.

This is a breaking change to the subpath exports, so handler imports need the `handlers/` segment added (and the `.ts` extension, since the package is now pure TS):

```diff
-import { filterMethod } from '@malobre/bihan/filter-method.js';
+import { filterMethod } from '@malobre/bihan/handlers/filter-method.ts';
```
