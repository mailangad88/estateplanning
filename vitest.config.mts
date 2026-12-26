import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // The content library is large: tests that load every page outgrow the 5s default on CI runners.
  test: { include: ["tests/**/*.test.ts"], testTimeout: 30_000 },
});
