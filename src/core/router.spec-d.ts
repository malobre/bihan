import { expectTypeOf, it } from "vitest";
import { route } from "./router.ts";

it("prevents `NoMatch` leak", async () => {
  const request = new Request("https://dummy.invalid");

  expectTypeOf(
    route(({ on }) => [on("GET", "*").pipe(() => "hello world")], request),
  ).toEqualTypeOf<Promise<string | undefined>>();
});
