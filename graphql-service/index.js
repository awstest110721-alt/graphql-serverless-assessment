
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");
const { Pool } = require("pg");

const {
  SecretsManagerClient,
  GetSecretValueCommand,
} = require("@aws-sdk/client-secrets-manager");

const app = express();

const PORT = Number(process.env.PORT || 4000);
const AWS_REGION = process.env.AWS_REGION || "ap-south-1";
const SECRET_ARN = process.env.SECRET_ARN;

const secretsClient = new SecretsManagerClient({
  region: AWS_REGION,
});

let pool;

async function getPool() {
  if (pool) {
    return pool;
  }

  if (!SECRET_ARN) {
    throw new Error("SECRET_ARN environment variable is missing");
  }

  console.log("Retrieving database credentials from Secrets Manager...");

  const response = await secretsClient.send(
    new GetSecretValueCommand({
      SecretId: SECRET_ARN,
    })
  );

  if (!response.SecretString) {
    throw new Error("Database secret is empty");
  }

  const secret = JSON.parse(response.SecretString);

  if (!secret.host || !secret.username || !secret.password || !secret.dbname) {
    throw new Error("Database secret is missing required fields");
  }

  pool = new Pool({
    host: secret.host,
    port: Number(secret.port || 5432),
    user: secret.username,
    password: secret.password,
    database: secret.dbname,
    max: 5,
    connectionTimeoutMillis: 10000,
    ssl: {
      rejectUnauthorized: false,
    },
  });

  pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error.message);
  });

  return pool;
}

// GraphQL schema
const schema = buildSchema(`
  type User {
    id: ID!
    name: String!
    email: String!
    created_at: String
  }

  type Query {
    message: String
    health: String
    users: [User!]!
  }

  type Mutation {
    createUser(name: String!, email: String!): User!
  }
`);

// GraphQL resolvers
const root = {
  message: () => "GraphQL server running on AWS ECS Fargate!",

  health: () => "GraphQL API is healthy!",

  users: async () => {
    const db = await getPool();

    const result = await db.query(
      "SELECT id, name, email, created_at FROM users ORDER BY id"
    );

    return result.rows;
  },

  createUser: async ({ name, email }) => {
    const db = await getPool();

    const result = await db.query(
      `INSERT INTO users (name, email)
       VALUES ($1, $2)
       RETURNING id, name, email, created_at`,
      [name, email]
    );

    return result.rows[0];
  },
};

// GraphQL endpoint
app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true,
  })
);

// Application health endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "graphql-server",
  });
});

// Start only after successful RDS connectivity test
async function startServer() {
  try {
    console.log("Starting GraphQL ECS application...");

    const db = await getPool();

    console.log("Testing RDS PostgreSQL connectivity...");

    await db.query("SELECT 1");

    console.log("RDS PostgreSQL connection successful");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`GraphQL server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("RDS PostgreSQL connection failed:", error.message);

    if (pool) {
      await pool.end().catch(() => {});
    }

    process.exit(1);
  }
}

startServer();
