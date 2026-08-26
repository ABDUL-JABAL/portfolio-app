import { prisma } from "../../config/db";
import { GraphQLContext, requireAdmin } from "../context";

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export const blogResolvers = {
  Query: {
    blogPosts: async (_: unknown, args: { published?: boolean }) => {
      return prisma.blogPost.findMany({
        where: args.published === undefined ? {} : { published: args.published },
        orderBy: { date: "desc" },
      });
    },
    blogPost: async (_: unknown, args: { id?: string; slug?: string }) => {
      if (args.id) return prisma.blogPost.findUnique({ where: { id: args.id } });
      if (args.slug) return prisma.blogPost.findUnique({ where: { slug: args.slug } });
      return null;
    },
  },
  Mutation: {
    createBlogPost: async (
      _: unknown,
      args: { input: { title: string; content: string; excerpt?: string; published?: boolean; date?: string } },
      ctx: GraphQLContext
    ) => {
      requireAdmin(ctx);
      const { title, content, excerpt, published, date } = args.input;
      let slug = slugify(title);

      // ensure slug uniqueness
      const existing = await prisma.blogPost.findUnique({ where: { slug } });
      if (existing) slug = `${slug}-${Date.now()}`;

      return prisma.blogPost.create({
        data: {
          title,
          slug,
          content,
          excerpt,
          published: published ?? true,
          date: date ? new Date(date) : new Date(),
        },
      });
    },
    updateBlogPost: async (
      _: unknown,
      args: { id: string; input: Partial<{ title: string; content: string; excerpt: string; published: boolean; date: string }> },
      ctx: GraphQLContext
    ) => {
      requireAdmin(ctx);
      const { date, ...rest } = args.input;
      return prisma.blogPost.update({
        where: { id: args.id },
        data: {
          ...rest,
          ...(date ? { date: new Date(date) } : {}),
        },
      });
    },
    deleteBlogPost: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      requireAdmin(ctx);
      await prisma.blogPost.delete({ where: { id: args.id } });
      return true;
    },
  },
};
