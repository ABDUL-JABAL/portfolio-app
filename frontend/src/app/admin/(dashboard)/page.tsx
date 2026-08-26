import Link from "next/link";

export default function AdminHome() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-gray-500 dark:text-gray-400">Manage your portfolio content.</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <Link href="/admin/projects" className="rounded-xl border border-gray-200 p-6 hover:border-primary dark:border-gray-700">
          <h2 className="text-lg font-semibold">Projects</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Create, edit, and delete portfolio projects.</p>
        </Link>
        <Link href="/admin/blog" className="rounded-xl border border-gray-200 p-6 hover:border-primary dark:border-gray-700">
          <h2 className="text-lg font-semibold">Blog Posts</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Write and manage blog posts (GraphQL).</p>
        </Link>
        <Link href="/admin/messages" className="rounded-xl border border-gray-200 p-6 hover:border-primary dark:border-gray-700">
          <h2 className="text-lg font-semibold">Messages</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">View messages sent from the contact form.</p>
        </Link>
      </div>
    </div>
  );
}
