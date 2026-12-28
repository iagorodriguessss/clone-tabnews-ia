import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    globalSetup: "./tests/servidor.js",
    // A home pode esperar até 5 segundos pela API do TabNews.
    testTimeout: 15_000,
  },
});
