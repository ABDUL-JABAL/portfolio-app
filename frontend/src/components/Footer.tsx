import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
      <p>
        Copyright &copy; {new Date().getFullYear()} <span className="text-primary">ABDULDJABAL</span> — All rights reserved.
      </p>
      <Link href="/admin/login" className="mt-2 inline-block text-xs text-gray-400 hover:text-primary">
        Admin
      </Link>
    </footer>
  );
}
