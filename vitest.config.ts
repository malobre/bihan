import { defineConfig } from "vitest/config";

export default defineConfig((env) => ({
  test: {
    typecheck: {
      enabled: true,
      tsconfig: "./tsconfig.vitest.json",
    },
    coverage: {
      include: ["src/**"],
      exclude: ["*.spec-d.ts", "*.bench.ts"],
    },
    ...(env.mode === "benchmark"
      ? {
          fileParallelism: false,
          execArgv: [
            "--cpu-prof",
            "--cpu-prof-dir=node_modules/.cache/bihan/vitest-prof",
            "--heap-prof",
            "--heap-prof-dir=node_modules/.cache/bihan/vitest-prof",
          ],
        }
      : {}),
  },
}));
