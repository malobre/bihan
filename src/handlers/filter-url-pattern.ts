import {
  type Context,
  type Handler,
  NoMatch,
  type RouteIntrinsics,
} from "@malobre/bihan";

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
  const urlPattern =
    pattern instanceof URLPattern
      ? pattern
      : typeof pattern === "string"
        ? new URLPattern({ pathname: pattern })
        : new URLPattern(pattern);

  return (ctx) => {
    const urlPatternResult = urlPattern.exec(ctx.request.url);

    if (urlPatternResult === null) {
      return NoMatch;
    }

    return ctx.with({ urlPatternResult });
  };
};
