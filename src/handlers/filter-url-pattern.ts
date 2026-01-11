import type { Context } from "#core/context.ts";
import { type Handler, NoMatch, type RouteIntrinsics } from "#core/router.ts";

// unbounded growth?
const cache = new Map<string, URLPattern>();

// TODO: replace usage by `Map.prototype.getOrInsertComputed` when available on more platforms
const cacheGetOrInsertComputed = (
  pattern: string,
  callback: () => URLPattern,
): URLPattern => {
  const result = cache.get(pattern);

  if (result) {
    return result;
  }

  const value = callback();

  cache.set(pattern, value);

  return value;
};

export const filterURLPattern = <TCtxData extends RouteIntrinsics>(
  // A pathname component pattern, URLPattern or URLPatternInit
  pattern: string | URLPattern | URLPatternInit,
): Handler<
  TCtxData,
  | typeof NoMatch
  | Context.Merge<
      TCtxData,
      {
        urlPatternResult: URLPatternResult;
      }
    >
> => {
  return (ctx) => {
    const urlPatternResult = (
      pattern instanceof URLPattern
        ? pattern
        : typeof pattern === "string"
          ? cacheGetOrInsertComputed(
              pattern,
              () => new URLPattern({ pathname: pattern }),
            )
          : cacheGetOrInsertComputed(
              JSON.stringify(pattern),
              () => new URLPattern(pattern),
            )
    ).exec(ctx.request.url);

    if (urlPatternResult === null) {
      return NoMatch;
    }

    return ctx.with({ urlPatternResult });
  };
};
