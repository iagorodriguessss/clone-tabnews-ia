import { Suspense } from "react";
import { connection } from "next/server";
import Confete from "./confete";

// A API informa o total de publicações no cabeçalho de paginação,
// então basta pedir um único item. A estratégia "new" conta todas as
// publicações; a padrão ("relevant") conta apenas uma parte delas.
const CONTENTS_URL =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1";

async function getTotalContents() {
  try {
    const response = await fetch(CONTENTS_URL, {
      // Reaproveita a resposta por 60 segundos entre os acessos, para não
      // consultar o TabNews a cada visita.
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`A API respondeu com status ${response.status}`);
    }

    const total = Number(response.headers.get("x-pagination-total-rows"));

    if (!Number.isInteger(total) || total <= 0) {
      throw new Error("A API não informou o total de publicações");
    }

    return total;
  } catch (error) {
    console.error("Erro ao consultar o TabNews:", error);
    return null;
  }
}

async function TotalConteudos() {
  // Garante que a página seja montada no acesso, e não no build. A consulta
  // em si usa o cache de 60 segundos definido em getTotalContents.
  await connection();
  const total = await getTotalContents();

  if (total === null) {
    return <p>Não foi possível carregar o total de conteúdos agora.</p>;
  }

  return (
    <p>
      <strong>{total.toLocaleString("pt-BR")}</strong> conteúdos publicados no
      TabNews
    </p>
  );
}

// Ocupa o mesmo espaço do total para a página não "pular" quando ele chegar.
function TotalConteudosCarregando() {
  return (
    <p aria-busy="true">
      <strong>…</strong> conteúdos publicados no TabNews
    </p>
  );
}

export default function Home() {
  // O conteúdo estático é enviado na hora; apenas o total espera pela API
  // do TabNews, que pode levar até 5 segundos para responder.
  return (
    <main>
      <Confete />
      <h1>Em construção</h1>
      <p>
        Estamos neste exato momento reconstruindo o tabnews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdo
        com valor concreto
      </p>
      <Suspense fallback={<TotalConteudosCarregando />}>
        <TotalConteudos />
      </Suspense>
      <a href="https://www.tabnews.com.br">Acessar o site oficial</a>
    </main>
  );
}
