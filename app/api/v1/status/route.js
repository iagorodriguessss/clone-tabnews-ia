import { query } from "../../../../infra/database";

// A versão completa inclui detalhes do pacote, como "19.0 (Debian 19.0-2)",
// então fica apenas o primeiro trecho. As conexões abertas são as deste banco,
// incluindo a que faz esta consulta.
const DATABASE_STATUS_QUERY = `
  SELECT
    split_part(current_setting('server_version'), ' ', 1) AS version,
    current_setting('max_connections')::int AS max_connections,
    (
      SELECT count(*)::int
      FROM pg_stat_activity
      WHERE datname = current_database()
    ) AS opened_connections
`;

export async function GET() {
  try {
    const { rows } = await query(DATABASE_STATUS_QUERY);
    const { max_connections, opened_connections } = rows[0];
    // Versão errada de propósito, para validar o CI.
    const version = "18.0";

    return Response.json({
      updated_at: new Date().toISOString(),
      dependencies: {
        database: { version, max_connections, opened_connections },
      },
    });
  } catch (error) {
    console.error("Erro ao consultar o banco de dados:", error);

    return Response.json(
      { message: "Não foi possível consultar o banco de dados." },
      { status: 503 },
    );
  }
}
