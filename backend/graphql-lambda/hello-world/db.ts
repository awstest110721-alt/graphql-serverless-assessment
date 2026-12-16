
import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.PGHOST || "host.docker.internal",
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || "graphql_user",
  password: process.env.PGPASSWORD || "graphql_pass123",
  database: process.env.PGDATABASE || "graphql_db",
  max: 1,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});
