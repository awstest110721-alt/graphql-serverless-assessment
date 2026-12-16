
import { ApolloServer } from "@apollo/server";
import {
  startServerAndCreateLambdaHandler,
  handlers,
} from "@as-integrations/aws-lambda";
import { pool } from "./db";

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

const resolvers = {
  Query: {
    hello: () => "Hello from GraphQL Lambda!",
    health: () => "GraphQL API is healthy!",
    users: async () => {
      const result = await pool.query(
        "SELECT id, name, email, created_at FROM users ORDER BY id"
      );
      return result.rows;
    },
  },

  Mutation: {
    createUser: async (_: unknown, args: { name: string; email: string }) => {
      const result = await pool.query(
        "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email, created_at",
        [args.name, args.email]
      );
      return result.rows[0];
    },
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

export const handler = startServerAndCreateLambdaHandler(
  server,
  handlers.createAPIGatewayProxyEventRequestHandler()
);
