import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import LogoutButton from "@/components/admin/LogoutButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function getServerSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("portfolio_token");
  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Cookie: `portfolio_token=${token.value}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();

  // Every /admin/* route runs through this layout except /admin/login (see below)
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <header className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="text-lg font-semibold">
            <span className="text-primary">Admin</span> Dashboard
          </Link>
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/admin/projects" className="hover:text-primary">Projects</Link>
            <Link href="/admin/blog" className="hover:text-primary">Blog</Link>
            <Link href="/admin/messages" className="hover:text-primary">Messages</Link>
            <Link href="/" className="hover:text-primary">View Site</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-500 dark:text-gray-400">{session.name}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
