import { type Context, isContext } from "./context.ts";

// A route handler function that receives a context and returns a value.
export type Handler<TCtxData extends object, TReturn> = (
  ctx: Context<TCtxData>,
) => TReturn;

// Extract non-context types from handler return type
type ExtractNonCtx<T> = T extends Context<infer _TCtxData> ? never : T;

type Replace<T, A, B> = T extends A ? B : T;

export interface Pipe<
  TInitialCtxData extends object,
  TCtxData extends object,
  TResponse = undefined,
> {
  pipe<TReturn>(
    handler: [TCtxData] extends [never]
      ? // Terminated pipe
        never
      : // Partial pipe
        Handler<TCtxData, TReturn>,
  ): Pipe<
    TInitialCtxData,
    | (undefined extends Awaited<TReturn> ? TCtxData : never)
    | Context.Unwrap<Awaited<TReturn>>,
    | ([ExtractNonCtx<Awaited<TReturn>>] extends [never]
        ? TResponse
        : Exclude<TResponse, undefined>)
    | Replace<ExtractNonCtx<Awaited<TReturn>>, void, undefined>
  >;

  intoHandler(): Handler<
    TInitialCtxData,
    Promise<
      Replace<
        [TCtxData] extends [never] ? Exclude<TResponse, undefined> : TResponse,
        void,
        undefined
      >
    >
  >;
}

export namespace Pipe {
  export type ReturnType<P> =
    P extends Pipe<infer _TInitialCtxData, infer _TCtxData, infer TResponse>
      ? TResponse
      : never;
}

export type NilPipe<TCtxData extends object> = Pipe<TCtxData, TCtxData>;

const pipeImpl = <TCtxData extends object>(
  handlers: Handler<TCtxData, unknown>[],
) => ({
  pipe(handler: Handler<TCtxData, unknown>) {
    return pipeImpl([...handlers, handler]);
  },
  intoHandler() {
    return async (initialCtx: Context<TCtxData>) => {
      let ctx = initialCtx;

      for (const handler of handlers) {
        const result = await handler(ctx);

        if (result === undefined) {
          continue;
        }

        if (isContext(result)) {
          // As handlers run `TCtxData` might not be the actual type.
          // This is fine because pipe continuity is ensured by our `Pipe` interface
          ctx = result as Context<TCtxData>;
          continue;
        }

        // Terminate pipe and return result
        return result;
      }

      return undefined;
    };
  },
});

export const createPipe = <TCtxData extends object>() =>
  pipeImpl([]) as NilPipe<TCtxData>;
