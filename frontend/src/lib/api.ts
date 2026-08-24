import { BlogPost, ContactFormInput, Project, Skill } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:4000/graphql";

/* ---------- REST: Projects & Skills & Contact ---------- */

export async function getProjects(): Promise<Project[]> {
  try {
    const res = await fetch(`${API_URL}/api/projects`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function getSkills(): Promise<Skill[]> {
  try {
    const res = await fetch(`${API_URL}/api/skills`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function sendContactMessage(input: ContactFormInput) {
  const res = await fetch(`${API_URL}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ? JSON.stringify(err.error) : "Failed to send message");
  }
  return res.json();
}

/* ---------- GraphQL: Blog ---------- */

async function graphqlRequest<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0]?.message || "GraphQL error");
  return json.data;
}

export async function getBlogPosts(published = true): Promise<BlogPost[]> {
  const query = `
    query BlogPosts($published: Boolean) {
      blogPosts(published: $published) {
        id title slug excerpt content published date createdAt updatedAt
      }
    }
  `;
  try {
    const data = await graphqlRequest<{ blogPosts: BlogPost[] }>(query, { published });
    return data.blogPosts;
  } catch {
    return [];
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const query = `
    query BlogPost($slug: String) {
      blogPost(slug: $slug) {
        id title slug excerpt content published date createdAt updatedAt
      }
    }
  `;
  const data = await graphqlRequest<{ blogPost: BlogPost | null }>(query, { slug });
  return data.blogPost;
}

export async function createBlogPost(input: {
  title: string;
  content: string;
  excerpt?: string;
  published?: boolean;
  date?: string;
}): Promise<BlogPost> {
  const query = `
    mutation CreateBlogPost($input: CreateBlogPostInput!) {
      createBlogPost(input: $input) {
        id title slug excerpt content published date createdAt updatedAt
      }
    }
  `;
  const data = await graphqlRequest<{ createBlogPost: BlogPost }>(query, { input });
  return data.createBlogPost;
}

export async function updateBlogPost(
  id: string,
  input: Partial<{ title: string; content: string; excerpt: string; published: boolean; date: string }>
): Promise<BlogPost> {
  const query = `
    mutation UpdateBlogPost($id: ID!, $input: UpdateBlogPostInput!) {
      updateBlogPost(id: $id, input: $input) {
        id title slug excerpt content published date createdAt updatedAt
      }
    }
  `;
  const data = await graphqlRequest<{ updateBlogPost: BlogPost }>(query, { id, input });
  return data.updateBlogPost;
}

export async function deleteBlogPost(id: string): Promise<boolean> {
  const query = `
    mutation DeleteBlogPost($id: ID!) {
      deleteBlogPost(id: $id)
    }
  `;
  const data = await graphqlRequest<{ deleteBlogPost: boolean }>(query, { id });
  return data.deleteBlogPost;
}
