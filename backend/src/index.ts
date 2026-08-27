import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { ApolloServer, HeaderMap } from "@apollo/server";
import { Request } from "express";
import bodyParser from "body-parser";

import restRoutes from "./rest/routes";
import { blogTypeDefs } from "./graphql/typeDefs/blog";
import { blogResolvers } from "./graphql/resolvers/blog";
import { errorHandler } from "./middleware/errorHandler";
import { AUTH_COOKIE_NAME, verifyAdminToken } from "./config/auth";
import { GraphQLContext } from "./graphql/context";

async function main() {
  const app = express();
  const PORT = process.env.PORT || 4000;

  app.use(helmet({ crossOriginEmbedderPolicy: false }));
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
  app.use(morgan("dev"));
  app.use(express.json());
  app.use(cookieParser());

  // Health check
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

  // REST API — mounted at /api/*
  app.use("/api", restRoutes);

  // GraphQL API — mounted at /graphql (used for the blog CRUD)
  // Reads are public; mutations require an authenticated admin (see graphql/context.ts).
  const apolloServer = new ApolloServer<GraphQLContext>({
    typeDefs: blogTypeDefs,
    resolvers: blogResolvers,
  });
  await apolloServer.start();
  app.use(
    "/graphql",
    bodyParser.json(),
    async (req: Request, res, next) => {
      try {
        const token = req.cookies?.[AUTH_COOKIE_NAME];
        const context: GraphQLContext = !token
          ? { admin: null }
          : (() => {
              try {
                return { admin: verifyAdminToken(token) };
              } catch {
                return { admin: null };
              }
            })();

        const response = await apolloServer.executeHTTPGraphQLRequest({
          httpGraphQLRequest: {
            method: req.method,
            headers: new HeaderMap(Object.entries(req.headers).map(([key, value]) => [
              key,
              Array.isArray(value) ? value.join(", ") : value || "",
            ])),
            search: req.originalUrl.includes("?")
              ? `?${req.originalUrl.split("?")[1]}`
              : "",
            body: req.body,
          },
          context: async () => context,
        });

        response.headers.forEach((value, key) => res.setHeader(key, value));
        res.statusCode = response.status || 200;
        if (response.body.kind === "complete") {
          res.send(response.body.string);
        } else {
          for await (const chunk of response.body.asyncIterator) {
            res.write(chunk);
          }
          res.end();
        }
      } catch (err) {
        next(err);
      }
    }
  );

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
