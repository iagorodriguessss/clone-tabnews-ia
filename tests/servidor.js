import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

const NEXT_BIN = createRequire(import.meta.url).resolve("next/dist/bin/next");
const HOST = "127.0.0.1";
const START_TIMEOUT = 30_000;
const STOP_TIMEOUT = 5_000;

// Usa uma porta livre para não conflitar com o servidor de desenvolvimento.
async function getFreePort() {
  const server = createServer().listen(0, HOST);
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
}

function hasExited(child) {
  return child.exitCode !== null || child.signalCode !== null;
}

async function waitUntilReady(child, baseUrl) {
  const deadline = Date.now() + START_TIMEOUT;

  while (Date.now() < deadline) {
    if (hasExited(child)) {
      throw new Error("O servidor encerrou antes de ficar pronto");
    }

    try {
      // Qualquer resposta HTTP indica que o servidor está no ar.
      await fetch(baseUrl, {
        method: "HEAD",
        signal: AbortSignal.timeout(10_000),
      });
      return;
    } catch {
      await sleep(100);
    }
  }

  throw new Error("O servidor demorou demais para ficar pronto");
}

async function stopServer(child) {
  if (hasExited(child)) return;

  const exited = once(child, "exit");
  child.kill("SIGTERM");

  // Se o servidor não encerrar sozinho, força o desligamento.
  const forceKill = setTimeout(() => child.kill("SIGKILL"), STOP_TIMEOUT);
  await exited;
  clearTimeout(forceKill);
}

// Liga o servidor de produção antes dos testes. A função retornada é executada
// pelo Vitest no fim, mesmo quando algum teste falha.
export default async function setup({ provide }) {
  const port = await getFreePort();
  const baseUrl = `http://${HOST}:${port}`;

  const child = spawn(
    process.execPath,
    [NEXT_BIN, "start", "--hostname", HOST, "--port", String(port)],
    {
      // O Vitest define NODE_ENV=test, que não vale para o build de produção.
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "ignore", "inherit"],
    },
  );

  try {
    await waitUntilReady(child, baseUrl);
  } catch (error) {
    await stopServer(child);
    throw error;
  }

  provide("baseUrl", baseUrl);

  return () => stopServer(child);
}
