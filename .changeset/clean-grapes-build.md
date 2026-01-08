---
"@malobre/bihan": major
---

The builtin handlers now live under a dedicated `handlers/` subfolder instead of the package root.

This is a breaking change to the subpath exports, so handler imports need the `handlers/` segment added:

```diff
-import { withHeader } from '@malobre/bihan/with-header.js';
+import { withHeader } from '@malobre/bihan/handlers/with-header.js';
```
