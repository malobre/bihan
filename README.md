# 🤏 Bihan

A tiny, type-safe router built on URLPattern with zero dependencies.

> **⚠️ Experimental Package**
>
> This package is experimental and under active development.
> Routing performance is sub-optimal (routes are matched linearly).
> The primary goal of this experiment is to develop a type-safe routing API.

## Installation

```bash
npm install @malobre/bihan
```

## Requirements

Bihan relies on the [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern) global: Node.js ≥ 24, Deno, Bun, Cloudflare Workers, Chrome/Edge ≥ 95, Firefox ≥ 142, Safari ≥ 26.

The package ships compiled JavaScript and type declarations from `dist/`.

## Usage

```typescript
import { createRouter } from "@malobre/bihan";

// `request` is the incoming Request, e.g. from a fetch handler.
const route = createRouter(({ on }) => [
  // Simple route returning data
  on("GET", "/health").pipe(() => ({ status: "ok" })),

  // Route with path parameters
  on("GET", "/users/:id").pipe((ctx) => {
    const userId = ctx.urlPatternResult.pathname.groups["id"];
    return Response.json({ userId });
  }),

  // Middleware with context augmentation
  on("GET", "/api/user")
    .pipe((ctx) => ctx.with({ user: "John" }))
    .pipe((ctx) => {
      // ctx.user is properly typed
      return Response.json({ message: `Hello ${ctx.user}` });
    }),
]);

const result = await route(request);
```

## Design

In bihan, routes are chains of functions, we call them "pipes".
Functions in a pipe are called handlers, they take a single `Context` parameter.
`Context` are objects; they provide a single `with(data)` method which returns a new `Context` augmented with `data`, overriding existing keys.
The first handler in a pipe receives a `Context` holding the HTTP `request` and any seed `ctxData`.

Handlers can return any value, but some have specific effects:

- a **`Context` object** - fed into the next handler
- **`undefined`** - keep the current context for the next handler
- **`NoMatch`** - abort the pipe; the router tries the next route
- **any other value** - terminate the pipe and return that value

A pipe that completes without terminating (every handler returned `undefined` or a `Context`) produces `undefined`.

## API

### `createRouter(createRoutes, ctxData?)`

Creates a routing function.

**Parameters:**

- `createRoutes({ createPipe, on })` - factory returning an array of routes (pipes)
- `ctxData` - optional seed data available to every handler; union-typed seed data is preserved in handler context types

**Returns:** `(request, ctxDataOverride?) => Promise<T | undefined>`, routing an incoming request to the first matching route.

**Behavior:**

- Routes are matched in order - first match wins
- Errors from handlers propagate to the caller

#### `on(method, pattern)`

Shorthand for `createPipe().pipe(filterMethod(method)).pipe(filterURLPattern(pattern))`.

**Parameters:**

- `method` - an HTTP method or an array of methods
- `pattern` - a pathname string (`"/users/:id"`), a `URLPattern`, or a `URLPatternInit`

**Returns:** a pipe builder with a `.pipe(handler)` method.

#### `createPipe()`

Provided to `createRoutes`; returns an empty pipe for custom handler chains. A pipe with no terminating handler resolves to `undefined`.

### `branch(factory, ctx)`

Runs a pipe factory against an existing context and returns its result, for reusing handler chains inside a handler.

## Handlers, middlewares, and filters

By convention, handlers that could return `NoMatch` are prefixed by `filter`.
Handlers that are not final, i.e. could return a `Context`, are prefixed by `with`.

### Builtin filters

- `filterMethod`
- `filterURLPattern`

### Builtin middlewares

- `withHeader`
- `withHeaderFn`
- `withContentType`
- `withAuthorization`

### Composable handlers

Make handlers generic over the context data so they compose with any pipe:

```typescript
import type { Context, RouteIntrinsics } from "@malobre/bihan";

// Validation middleware - generic over context type
const validateBody = async <TCtxData extends RouteIntrinsics>(
  ctx: Context<TCtxData>,
) => {
  const body = await ctx.request.json();

  if (!body.name) {
    return Response.json({ error: "Name required" }, { status: 400 });
  }

  return ctx.with({ body });
};
```
