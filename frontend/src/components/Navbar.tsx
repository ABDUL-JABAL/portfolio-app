"use client";

import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "#Home", label: "Home" },
  { href: "#Education", label: "Education" },
  { href: "#Projects", label: "Projects" },
  { href: "#Blog", label: "Blog" },
  { href: "#Contact", label: "Contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between bg-white/80 px-6 py-4 backdrop-blur dark:bg-bg-dark/80">
      <p className="text-xl font-semibold">
        <span className="text-primary">DJABAL</span>
      </p>

      <ul className={`gap-8 md:flex ${menuOpen ? "flex flex-col absolute top-16 left-0 w-full bg-white p-6 dark:bg-bg-dark" : "hidden"}`}>
        {NAV_LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href} className="font-medium tracking-wide hover:text-primary" onClick={() => setMenuOpen(false)}>
              {link.label.toUpperCase()}
            </a>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-4">
        <a href="/admin/login" className="font-medium text-primary hover:opacity-80">
          Admin
        </a>
        <button
          aria-label="Toggle dark mode"
          onClick={() => setDark((d) => !d)}
          className="rounded-full border border-gray-300 px-3 py-1 text-sm dark:border-gray-600"
        >
          {dark ? "☀️" : "🌙"}
        </button>
        <button className="text-2xl md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">
          ☰
        </button>
      </div>
    </nav>
  );
}
