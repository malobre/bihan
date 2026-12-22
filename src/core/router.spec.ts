import { expect, it } from "vitest";
import { branch, createRouter, NoMatch } from "./router.ts";

it("let errors bubble", async () => {
  const request = new Request("https://dummy.invalid");

  await expect(
    createRouter(({ createPipe }) => [
      createPipe().pipe(() => {
        throw "an error";
      }),
    ])(request),
  ).rejects.toThrowErrorMatchingInlineSnapshot(`"an error"`);
});

it("returns undefined when no route matches", async () => {
  const request = new Request("https://dummy.invalid");

  await expect(createRouter(() => [])(request)).resolves.toBeUndefined();
});

it("can create branches", async () => {
  const request = new Request("https://dummy.invalid");

  await expect(
    createRouter(({ createPipe }) => [
      createPipe().pipe((ctx) => {
        return branch((pipe) => {
          return pipe(() => ({ success: true }));
        }, ctx);
      }),
    ])(request),
  ).resolves.toMatchInlineSnapshot(`
    {
      "success": true,
    }
  `);
});

it("provides `on` util", async () => {
  const request = new Request("https://dummy.invalid");

  await expect(
    createRouter(({ on }) => [on("GET", "/").pipe(() => ({ success: true }))])(
      request,
    ),
  ).resolves.toMatchInlineSnapshot(`
    {
      "success": true,
    }
  `);
});

it("does not leak ctx mutations across routes", async () => {
  const request = new Request("https://dummy.invalid");

  await expect(
    createRouter(({ createPipe }) => [
      createPipe().pipe((ctx) => {
        // Mutate in place, then bail out: the next route must not see it.
        (ctx as { mutated?: boolean }).mutated = true;
        return NoMatch;
      }),
      createPipe().pipe((ctx) => ({
        success: !("mutated" in ctx),
      })),
    ])(request),
  ).resolves.toMatchInlineSnapshot(`
    {
      "success": true,
    }
  `);
});

it("handles `NoMatch`", async () => {
  const request = new Request("https://dummy.invalid");

  await expect(
    createRouter(({ createPipe }) => [
      createPipe().pipe(() => {
        return NoMatch;
      }),
      createPipe().pipe(() => ({ success: true })),
    ])(request),
  ).resolves.toMatchInlineSnapshot(`
    {
      "success": true,
    }
  `);
});

it("provides seed ctxData to handlers", async () => {
  const request = new Request("https://dummy.invalid");

  const route = createRouter(
    ({ createPipe }) => [createPipe().pipe((ctx) => ctx.seed)],
    { seed: "value" },
  );

  await expect(route(request)).resolves.toBe("value");
});

it("provides seed ctxData through on()", async () => {
  const request = new Request("https://dummy.invalid/health");

  const route = createRouter(
    ({ on }) => [on("GET", "/health").pipe((ctx) => ctx.seed)],
    { seed: "value" },
  );

  await expect(route(request)).resolves.toBe("value");
});

it("merges per-request ctxData over the seed", async () => {
  const request = new Request("https://dummy.invalid");

  const route = createRouter(
    ({ createPipe }) => [createPipe().pipe((ctx) => [ctx.a, ctx.b])],
    { a: 1, b: 2 },
  );

  await expect(route(request, { a: 10, b: 20 })).resolves.toEqual([10, 20]);
});

it("injects the request over seed data", async () => {
  const seedRequest = new Request("https://seed.invalid");
  const request = new Request("https://dummy.invalid/health");

  const route = createRouter(
    ({ createPipe }) => [createPipe().pipe((ctx) => ctx.request)],
    { request: seedRequest },
  );

  await expect(route(request)).resolves.toBe(request);
});

it("returns undefined when a matched route produces no value", async () => {
  const request = new Request("https://dummy.invalid");

  await expect(
    createRouter(({ createPipe }) => [
      // Matches but never terminates: every handler passes the context through.
      createPipe().pipe((ctx) => ctx.with({ step: 1 })),
      createPipe().pipe(() => "second route"),
    ])(request),
  ).resolves.toBeUndefined();
});

it("returns undefined for a matched route with no handlers", async () => {
  const request = new Request("https://dummy.invalid/health");

  await expect(
    createRouter(({ on }) => [
      on("GET", "/health"),
      on("GET", "/health").pipe(() => "second route"),
    ])(request),
  ).resolves.toBeUndefined();
});
