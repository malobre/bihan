import type { Context, Handler, RouteIntrinsics } from "@malobre/bihan";

export type ExpectFn<TCtx extends RouteIntrinsics, TRes> = (
  value: string | null,
  context: Context<TCtx>,
) => TRes;

// Runs `expect` function against a header.
//
// `name` is case-insensitive.
export const withHeaderFn =
  <TCtx extends RouteIntrinsics, TRes>(
    name: string,
    expect: ExpectFn<TCtx, TRes>,
  ): Handler<TCtx, TRes> =>
  (ctx): TRes =>
    expect(ctx.request.headers.get(name), ctx);
