import "dotenv/config";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("Falta DATABASE_URL en el entorno (.env).");
}

const url = new URL(process.env.DATABASE_URL);
const esLocal =
  url.hostname === "127.0.0.1" || url.hostname === "localhost";

// Evita que sslmode en la URL dispare el aviso o pise la config de Pool
url.searchParams.delete("sslmode");

export const pool = new Pool({
  connectionString: url.toString(),
  ssl: esLocal ? false : { rejectUnauthorized: true },
});