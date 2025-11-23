import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  server: process.env.DB_HOST,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

let pool;

export const getPool = async (retries = 10, delay = 3000) => {
  if (pool) return pool;

  while (retries > 0) {
    try {
      console.log(`Intentando conectar a SQL Server... (${11 - retries}/10)`);
      pool = await sql.connect(config);
      console.log("SQL Server conectado.");
      return pool;
    } catch (err) {
      console.error("Error conectando a SQL Server:", err.message);

      retries--;
      if (retries === 0) throw new Error("No se pudo conectar a SQL Server.");

      console.log(`Reintentando en ${delay / 1000}s...\n`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }
};
