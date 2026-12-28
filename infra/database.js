import { Pool } from "pg";

// Quando existe, a DATABASE_URL prevalece sobre as credenciais separadas. Ela usa
// SSL, com validação do certificado, a menos que a própria URL defina outro modo,
// como "?sslmode=disable".
export const connectionConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL, ssl: true }
  : {
      host: process.env.POSTGRES_HOST,
      port: process.env.POSTGRES_PORT,
      user: process.env.POSTGRES_USER,
      database: process.env.POSTGRES_DB,
      password: process.env.POSTGRES_PASSWORD,
    };

const pool = new Pool({
  ...connectionConfig,
  connectionTimeoutMillis: 5_000,
});

// Sem este tratamento, a queda de uma conexão ociosa derruba o servidor.
pool.on("error", (error) => {
  console.error("Erro em uma conexão ociosa com o banco de dados:", error);
});

export function query(text, values) {
  return pool.query(text, values);
}
