
import { ApolloServer } from "@apollo/server";
import {
  startServerAndCreateLambdaHandler,
  handlers,
} from "@as-integrations/aws-lambda";
import { pool } from "./db";

const FRONTEND_ORIGIN =
  "http://graphql-serverless-frontend-157108548639.s3-website.ap-south-1.amazonaws.com";

const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
    created_at: String
  }

  type Query {
    hello: String!
    health: String!
    users: [User!]!
  }

  type Mutation {
    createUser(name: String!, email: String!): User!
  }
`;

const ensureUsersTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
};

const resolvers = {
  Query: {
    hello: () => "Hello from GraphQL Lambda!",

    health: () => "GraphQL API is healthy!",

    users: async () => {
      await ensureUsersTable();

      const result = await pool.query(
        "SELECT id, name, email, created_at FROM users ORDER BY id"
      );

      return result.rows;
    },
  },

  Mutation: {
    createUser: async (
      _: unknown,
      args: { name: string; email: string }
    ) => {
      await ensureUsersTable();

      const result = await pool.query(
        `INSERT INTO users (name, email)
         VALUES ($1, $2)
         RETURNING id, name, email, created_at`,
        [args.name, args.email]
      );

      return result.rows[0];
    },
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [
    {
      async requestDidStart() {
        return {
          async willSendResponse({ response }) {
            response.http.headers.set(
              "Access-Control-Allow-Origin",
              FRONTEND_ORIGIN
            );
            response.http.headers.set(
              "Access-Control-Allow-Headers",
              "Content-Type,Authorization"
            );
            response.http.headers.set(
              "Access-Control-Allow-Methods",
              "GET,POST,OPTIONS"
            );
          },
        };
      },
    },
  ],
});

export const handler = startServerAndCreateLambdaHandler(
  server,
  handlers.createAPIGatewayProxyEventRequestHandler()
);
