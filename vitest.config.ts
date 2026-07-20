import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    exclude: ["e2e/**"],
    coverage: {
      reporter: ["text", "html"],
      include: ["lib/domain.ts", "lib/permissions.ts"],
    },
  },
});
