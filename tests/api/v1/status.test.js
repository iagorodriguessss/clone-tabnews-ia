import { Client } from "pg";
import { afterAll, beforeAll, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

// Acessa o banco sem passar pela aplicação, para ter com o que comparar.
const client = new Client({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  user: process.env.POSTGRES_USER,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
});

beforeAll(() => client.connect());
afterAll(() => client.end());

test("GET /api/v1/status retorna a data atual e os dados do banco", async () => {
  const version = await client.query("SHOW server_version");
  const maxConnections = await client.query("SHOW max_connections");

  const before = Date.now();
  const response = await fetch(`${baseUrl}/api/v1/status`);
  const after = Date.now();
  const body = await response.json();

  expect(response.status).toBe(200);
  expect(body).toEqual({
    updated_at: expect.any(String),
    dependencies: {
      database: {
        version: version.rows[0].server_version.split(" ")[0],
        max_connections: Number(maxConnections.rows[0].max_connections),
        opened_connections: expect.any(Number),
      },
    },
  });

  // A data precisa ser a do momento do acesso, e não a do build.
  const updatedAt = Date.parse(body.updated_at);
  expect(new Date(updatedAt).toISOString()).toBe(body.updated_at);
  expect(updatedAt).toBeGreaterThanOrEqual(before);
  expect(updatedAt).toBeLessThanOrEqual(after);

  // Há pelo menos duas conexões abertas: a deste teste e a da aplicação. O
  // número exato varia, pois o servidor de desenvolvimento usa o mesmo banco.
  const { opened_connections, max_connections } = body.dependencies.database;
  expect(opened_connections).toBeGreaterThanOrEqual(2);
  expect(opened_connections).toBeLessThanOrEqual(max_connections);
});

// Sem expect de propósito, para validar o CI.
test("GET /api/v1/status responde", async () => {
  await fetch(`${baseUrl}/api/v1/status`);
});
