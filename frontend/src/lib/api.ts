import { BlogPost, ContactFormInput, Project, Skill } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:4000/graphql";

/* ---------- REST: Projects & Skills & Contact ---------- */

export async function getProjects(): Promise<Project[]> {
  try {
    const res = await fetch(`${API_URL}/api/projects`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function uploadProjectImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch(`${API_URL}/api/projects/upload`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to upload image");
  const data = await res.json();
  return `${API_URL}${data.imageUrl}`;
}

export async function getSkills(): Promise<Skill[]> {
  try {
    const res = await fetch(`${API_URL}/api/skills`, { cache: "no-store" });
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

/* ---------- REST: Admin-only project mutations ---------- */

export async function createProject(input: Omit<Project, "id" | "order"> & { order?: number }): Promise<Project> {
  const res = await fetch(`${API_URL}/api/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to create project");
  return res.json();
}

export async function updateProject(id: string, input: Partial<Project>): Promise<Project> {
  const res = await fetch(`${API_URL}/api/projects/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to update project");
  return res.json();
}

export async function deleteProject(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/api/projects/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to delete project");
}

/* ---------- Auth ---------- */

export interface AdminSession {
  id: string;
  email: string;
  name: string;
}

export async function login(email: string, password: string): Promise<AdminSession> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Login failed");
  return res.json();
}

export async function logout(): Promise<void> {
  await fetch(`${API_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
}

export async function getSession(): Promise<AdminSession | null> {
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, { credentials: "include", cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/* ---------- REST: Admin-only contact inbox ---------- */

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  read: boolean;
  createdAt: string;
}

export async function getMessages(): Promise<ContactMessage[]> {
  const res = await fetch(`${API_URL}/api/contact`, { credentials: "include", cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export async function markMessageRead(id: string): Promise<void> {
  await fetch(`${API_URL}/api/contact/${id}/read`, { method: "PATCH", credentials: "include" });
}

export async function deleteMessage(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/api/contact/${id}`, { method: "DELETE", credentials: "include" });
  if (!res.ok) throw new Error("Failed to delete message");
}

/* ---------- GraphQL: Blog ---------- */

async function graphqlRequest<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
    credentials: "include", // sends the admin auth cookie for mutations
  });
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0]?.message || "GraphQL error");
  return json.data;
}

export async function getBlogPosts(published?: boolean): Promise<BlogPost[]> {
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
