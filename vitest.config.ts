import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // tsconfig keeps JSX as-is for Next; tests that import .tsx need it compiled.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: ["tests/**/*.int.test.ts", "node_modules/**"],
    coverage: { provider: "v8", include: ["src/lib/**"] },
  },
});
