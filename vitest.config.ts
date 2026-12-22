import { defineConfig } from "vitest/config";

export default defineConfig(() => ({
  test: {
    typecheck: {
      enabled: true,
      tsconfig: "./tsconfig.json",
    },
    coverage: {
      include: ["src/**"],
      exclude: ["**/*.spec-d.ts", "**/*.bench.ts", "src/index.ts"],
    },
  },
}));
