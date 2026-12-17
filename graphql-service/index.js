
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();

const schema = buildSchema(`
  type Query {
    message: String
  }
`);

const root = {
  message: () => "GraphQL server running on AWS ECS Fargate!"
};

app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true
  })
);

app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

app.listen(4000, "0.0.0.0", () => {
  console.log("GraphQL server running on port 4000");
});
