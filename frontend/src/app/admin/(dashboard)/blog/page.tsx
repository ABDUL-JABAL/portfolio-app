"use client";

import { FormEvent, useEffect, useState } from "react";
import { createBlogPost, deleteBlogPost, getBlogPosts, updateBlogPost } from "@/lib/api";
import { BlogPost } from "@/types";

const emptyForm = { title: "", content: "", excerpt: "", published: true };

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    // no filter => admin sees both published posts and drafts
    const all = await getBlogPosts();
    setPosts(all);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  function startEdit(post: BlogPost) {
    setEditingId(post.id);
    setForm({ title: post.title, content: post.content, excerpt: post.excerpt || "", published: post.published });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await updateBlogPost(editingId, form);
      } else {
        await createBlogPost(form);
      }
      cancelEdit();
      await refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this post?")) return;
    await deleteBlogPost(id);
    await refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Blog Posts</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl border border-gray-200 p-6 dark:border-gray-700">
        <h2 className="font-semibold">{editingId ? "Edit Post" : "New Post"}</h2>
        <input
          required
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
        />
        <input
          placeholder="Short excerpt (optional)"
          value={form.excerpt}
          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
        />
        <textarea
          required
          placeholder="Content"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          rows={6}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
          />
          Published (visible on the public site)
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" className="rounded-full bg-primary px-6 py-2 font-medium text-white hover:opacity-90">
            {editingId ? "Save Changes" : "Publish Post"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded-full border border-gray-300 px-6 py-2 dark:border-gray-600">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-8">
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="grid gap-4">
            {posts.map((post) => (
              <div key={post.id} className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                <div>
                  <h3 className="font-semibold">
                    {post.title} {!post.published && <span className="ml-2 text-xs text-yellow-600">(draft)</span>}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(post.date).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-3 text-sm font-medium">
                  <button onClick={() => startEdit(post)} className="text-primary hover:underline">Edit</button>
                  <button onClick={() => handleDelete(post.id)} className="text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            ))}
            {posts.length === 0 && <p className="text-gray-500">No posts yet — write one above.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
