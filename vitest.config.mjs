import { defineConfig } from "vitest/config";

// Credenciais do banco local para o servidor e para os testes. O build de
// produção não lê este arquivo. Variáveis já definidas no ambiente prevalecem.
process.loadEnvFile(new URL(".env.development", import.meta.url));

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    globalSetup: "./tests/servidor.js",
    // A home pode esperar até 5 segundos pela API do TabNews.
    testTimeout: 15_000,
  },
});
