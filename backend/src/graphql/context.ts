import { GraphQLError } from "graphql";
import { AdminTokenPayload } from "../config/auth";

export interface GraphQLContext {
  admin: AdminTokenPayload | null;
}

/** Throws an UNAUTHENTICATED GraphQL error unless the request carries a valid admin cookie. */
export function requireAdmin(ctx: GraphQLContext): AdminTokenPayload {
  if (!ctx.admin) {
    throw new GraphQLError("Not authenticated — admin login required", {
      extensions: { code: "UNAUTHENTICATED", http: { status: 401 } },
    });
  }
  return ctx.admin;
}
