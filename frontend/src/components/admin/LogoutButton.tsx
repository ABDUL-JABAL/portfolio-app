"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/lib/api";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button onClick={handleLogout} className="rounded-full border border-gray-300 px-4 py-1 hover:border-primary dark:border-gray-600">
      Log out
    </button>
  );
}
