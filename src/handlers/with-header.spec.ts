import { expect, it, vi } from "vitest";
import { createContext } from "#core/context.ts";
import { withHeaderFn } from "./with-header.ts";

it("passes the header value and context to the expectation", () => {
  const request = new Request("https://localhost", {
    headers: { "X-custom": "value" },
  });
  const ctx = createContext({ request });
  const expectHeader = vi.fn((value: string | null, context: unknown) => ({
    value,
    context,
  }));

  const result = withHeaderFn("X-custom", expectHeader)(ctx);

  expect(result).toEqual({ value: "value", context: ctx });
  expect(expectHeader).toHaveBeenCalledTimes(1);
  expect(expectHeader).toHaveBeenCalledWith("value", ctx);
});

it("passes null when the header is missing", () => {
  const ctx = createContext({
    request: new Request("https://localhost"),
  });
  const expectHeader = vi.fn(
    (value: string | null, _context: unknown) => value,
  );

  const result = withHeaderFn("X-custom", expectHeader)(ctx);

  expect(result).toBeNull();
  expect(expectHeader).toHaveBeenCalledTimes(1);
  expect(expectHeader).toHaveBeenCalledWith(null, ctx);
});
