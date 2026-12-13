import { expectTypeOf, it } from "vitest";
import { createRouter } from "./router.ts";

it("prevents `NoMatch` leak", async () => {
  const request = new Request("https://dummy.invalid");

  expectTypeOf(
    createRouter(({ on }) => [on("GET", "*").pipe(() => "hello world")])(
      request,
    ),
  ).toEqualTypeOf<Promise<string | undefined>>();
});

it("provides seed ctxData to handlers", () => {
  const route = createRouter(
    ({ createPipe }) => [
      createPipe().pipe((ctx) => {
        expectTypeOf(ctx.seed).toEqualTypeOf<string>();
        expectTypeOf(ctx.request).toEqualTypeOf<Request>();

        return ctx.seed;
      }),
    ],
    { seed: "value" },
  );

  expectTypeOf(route(new Request("https://dummy.invalid"))).toEqualTypeOf<
    Promise<string | undefined>
  >();
});

it("preserves union-typed seed data", () => {
  createRouter(
    ({ createPipe }) => [
      createPipe().pipe((ctx) => {
        if ("a" in ctx) {
          expectTypeOf(ctx.a).toEqualTypeOf<boolean>();
        } else {
          expectTypeOf(ctx.b).toEqualTypeOf<boolean>();
        }

        return "x";
      }),
    ],
    {} as { a: boolean } | { b: boolean },
  );
});

it("preserves union-typed seed data through on()", () => {
  createRouter(
    ({ on }) => [
      on("GET", "/").pipe((ctx) => {
        if ("a" in ctx) {
          expectTypeOf(ctx.a).toEqualTypeOf<boolean>();
        } else {
          expectTypeOf(ctx.b).toEqualTypeOf<boolean>();
        }
        expectTypeOf(ctx.urlPatternResult).toEqualTypeOf<URLPatternResult>();

        return "x";
      }),
    ],
    {} as { a: boolean } | { b: boolean },
  );
});
