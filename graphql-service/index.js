
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");
const { Pool } = require("pg");
const {
  SecretsManagerClient,
  GetSecretValueCommand,
} = require("@aws-sdk/client-secrets-manager");

const app = express();

const secretsClient = new SecretsManagerClient({
  region: process.env.AWS_REGION || "ap-south-1",
});

let pool;

async function getPool() {
  if (pool) return pool;

  const response = await secretsClient.send(
    new GetSecretValueCommand({
      SecretId: process.env.SECRET_ARN,
    })
  );

  if (!response.SecretString) {
    throw new Error("Database secret is empty");
  }

  const secret = JSON.parse(response.SecretString);

  pool = new Pool({
    host: secret.host,
    port: Number(secret.port || 5432),
    user: secret.username,
    password: secret.password,
    database: secret.dbname,
    max: 5,
    connectionTimeoutMillis: 10000,
    ssl: { rejectUnauthorized: false },
  });

  return pool;
}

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

app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true,
  })
);

app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

app.listen(4000, "0.0.0.0", () => {
  console.log("GraphQL server running on port 4000");
});
