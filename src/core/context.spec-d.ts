import { describe, expectTypeOf, it } from "vitest";

import { createContext } from "./context.ts";

describe("createContext", () => {
  it("creates", () => {
    expectTypeOf(
      createContext({
        a: true,
      }),
    ).toMatchObjectType<{ a: boolean }>();
  });

  it("handles union type", () => {
    const context = createContext({} as { a: boolean } | { b: boolean });

    if ("a" in context) {
      expectTypeOf(context).toMatchObjectType<{ a: boolean }>();
    } else {
      expectTypeOf(context).toMatchObjectType<{ b: boolean }>();
    }
  });
});

it("extends", () => {
  expectTypeOf(
    createContext({
      a: true,
    }).with({ b: "hello" }),
  ).toMatchObjectType<{
    a: boolean;
    b: string;
  }>();
});

it("overrides", () => {
  expectTypeOf(
    createContext({
      a: true,
    }).with({ a: "hello" }),
  ).toMatchObjectType<{
    a: string;
  }>();
});
