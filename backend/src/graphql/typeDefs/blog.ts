export const blogTypeDefs = `#graphql
  type BlogPost {
    id: ID!
    title: String!
    slug: String!
    content: String!
    excerpt: String
    published: Boolean!
    date: String!
    createdAt: String!
    updatedAt: String!
  }

  input CreateBlogPostInput {
    title: String!
    content: String!
    excerpt: String
    published: Boolean
    date: String
  }

  input UpdateBlogPostInput {
    title: String
    content: String
    excerpt: String
    published: Boolean
    date: String
  }

  type Query {
    blogPosts(published: Boolean): [BlogPost!]!
    blogPost(id: ID, slug: String): BlogPost
  }

  type Mutation {
    createBlogPost(input: CreateBlogPostInput!): BlogPost!
    updateBlogPost(id: ID!, input: UpdateBlogPostInput!): BlogPost!
    deleteBlogPost(id: ID!): Boolean!
  }
`;
