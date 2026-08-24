import { BlogPost } from "@/types";

export default function Blog({ posts }: { posts: BlogPost[] }) {
  return (
    <section id="Blog" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="mb-2 text-center text-3xl font-bold">BLOG</h2>
      <p className="mb-10 text-center text-gray-500 dark:text-gray-400">Check out my latest thoughts and insights</p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.length === 0 && (
          <p className="col-span-full text-center text-gray-500">No posts yet — check back soon.</p>
        )}
        {posts.map((post) => (
          <article key={post.id} className="rounded-xl border border-gray-200 p-6 shadow-sm transition hover:-translate-y-1 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-primary">{post.title}</h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {new Date(post.date).toLocaleDateString()}
            </p>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              {post.excerpt || post.content.slice(0, 120) + "..."}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
