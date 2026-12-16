
import { ApolloServer } from "@apollo/server";
import {
  startServerAndCreateLambdaHandler,
  handlers,
} from "@as-integrations/aws-lambda";

// GraphQL Schema
const typeDefs = `#graphql
  type Query {
    hello: String!
    health: String!
  }
`;

// GraphQL Resolvers
const resolvers = {
  Query: {
    hello: () => "Hello from GraphQL Lambda!",
    health: () => "GraphQL API is healthy!",
  },
};

// Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// AWS Lambda Handler - API Gateway REST API (v1)
export const handler = startServerAndCreateLambdaHandler(
  server,
  handlers.createAPIGatewayProxyEventRequestHandler()
);
