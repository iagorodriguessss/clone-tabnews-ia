import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

test('a home retorna 200 e mostra "Em construção"', async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();

  expect(response.status).toBe(200);
  // Confere o <h1> porque o <title> tem o mesmo texto em todas as páginas,
  // inclusive na de erro 404.
  expect(html).toMatch(/<h1[^>]*>Em construção<\/h1>/);
});

test("um endereço que não existe retorna 404", async () => {
  const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

  expect(response.status).toBe(404);
});
