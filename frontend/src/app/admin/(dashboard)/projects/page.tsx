"use client";

import { FormEvent, useEffect, useState } from "react";
import { createProject, deleteProject, getProjects, updateProject, uploadProjectImage } from "@/lib/api";
import { Project } from "@/types";

const emptyForm = { title: "", description: "", imageUrl: "", techStack: "", githubUrl: "", liveUrl: "" };

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  async function refresh() {
    setLoading(true);
    setProjects(await getProjects());
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  function startEdit(project: Project) {
    setEditingId(project.id);
    setForm({
      title: project.title,
      description: project.description,
      imageUrl: project.imageUrl || "",
      techStack: project.techStack.join(", "),
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const payload = {
      title: form.title,
      description: form.description,
      imageUrl: form.imageUrl || undefined,
      techStack: form.techStack.split(",").map((t) => t.trim()).filter(Boolean),
      githubUrl: form.githubUrl || undefined,
      liveUrl: form.liveUrl || undefined,
    };
    try {
      if (editingId) {
        await updateProject(editingId, payload);
      } else {
        await createProject(payload as any);
      }
      cancelEdit();
      await refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
  }

  async function handleImageChange(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploadingImage(true);
    try {
      const imageUrl = await uploadProjectImage(file);
      setForm((current) => ({ ...current, imageUrl }));
    } catch (err: any) {
      setError(err.message || "Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this project?")) return;
    await deleteProject(id);
    await refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Projects</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl border border-gray-200 p-6 dark:border-gray-700">
        <h2 className="font-semibold">{editingId ? "Edit Project" : "New Project"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
          />
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:border-primary dark:border-gray-600">
            <span className="shrink-0 text-sm text-gray-500">Project image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageChange(e.target.files?.[0])}
              className="sr-only"
            />
            <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white">Choose image</span>
            <span className="min-w-0 truncate text-sm text-gray-500 dark:text-gray-400">
              {uploadingImage ? "Uploading..." : form.imageUrl ? "Image selected" : "No image selected"}
            </span>
          </label>
        </div>
        <textarea
          required
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
        />
        <input
          placeholder="Tech stack (comma-separated: HTML, CSS, JavaScript)"
          value={form.techStack}
          onChange={(e) => setForm({ ...form, techStack: e.target.value })}
          className="w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            placeholder="GitHub URL"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            className="rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
          />
          <input
            placeholder="Live Demo URL"
            value={form.liveUrl}
            onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
            className="rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={uploadingImage} className="rounded-full bg-primary px-6 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50">
            {editingId ? "Save Changes" : "Add Project"}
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
            {projects.map((project) => (
              <div key={project.id} className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                <div>
                  <h3 className="font-semibold">{project.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{project.techStack.join(", ")}</p>
                </div>
                <div className="flex gap-3 text-sm font-medium">
                  <button onClick={() => startEdit(project)} className="text-primary hover:underline">Edit</button>
                  <button onClick={() => handleDelete(project.id)} className="text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            ))}
            {projects.length === 0 && <p className="text-gray-500">No projects yet — add one above.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
