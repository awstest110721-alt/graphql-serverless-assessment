
import { Pool } from "pg";
import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from "@aws-sdk/client-secrets-manager";

const secretsClient = new SecretsManagerClient({
  region: "ap-south-1",
});

let dbPool: Pool | null = null;

async function getPool(): Promise<Pool> {
  if (dbPool) return dbPool;

  const response = await secretsClient.send(
    new GetSecretValueCommand({
      SecretId: process.env.SECRET_ARN,
    })
  );

  if (!response.SecretString) {
    throw new Error("Database secret is empty");
  }

  const secret = JSON.parse(response.SecretString);

  dbPool = new Pool({
    host: secret.host,
    port: Number(secret.port || 5432),
    user: secret.username,
    password: secret.password,
    database: secret.dbname,
    max: 1,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    ssl: { rejectUnauthorized: false },
  });

  return dbPool;
}

export const pool = {
  query: async (text: string, values?: any[]) => {
    const connection = await getPool();
    return connection.query(text, values);
  },
};
