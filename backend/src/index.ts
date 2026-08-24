import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import bodyParser from "body-parser";

import restRoutes from "./rest/routes";
import { blogTypeDefs } from "./graphql/typeDefs/blog";
import { blogResolvers } from "./graphql/resolvers/blog";
import { errorHandler } from "./middleware/errorHandler";

async function main() {
  const app = express();
  const PORT = process.env.PORT || 4000;

  app.use(helmet({ crossOriginEmbedderPolicy: false }));
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
  app.use(morgan("dev"));
  app.use(express.json());

  // Health check
  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  // REST API — mounted at /api/*
  app.use("/api", restRoutes);

  // GraphQL API — mounted at /graphql (used for the blog CRUD)
  const apolloServer = new ApolloServer({
    typeDefs: blogTypeDefs,
    resolvers: blogResolvers,
  });
  await apolloServer.start();
  app.use("/graphql", bodyParser.json(), expressMiddleware(apolloServer));

  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`🚀 REST API ready at   http://localhost:${PORT}/api`);
    console.log(`🚀 GraphQL API ready at http://localhost:${PORT}/graphql`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
