'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const themes = [
  "light", "dark", "cupcake", "bumblebee", "emerald", "corporate",
  "synthwave", "retro", "cyberpunk", "valentine", "halloween",
  "garden", "forest", "aqua", "lofi", "pastel", "fantasy",
  "wireframe", "black", "luxury", "dracula", "cmyk", "autumn",
  "business", "acid", "lemonade", "night", "coffee", "winter"
];

export default function ThemeNavbar() {
  const [theme, setTheme] = useState("corporate");
  const [menuOpen, setMenuOpen] = useState(false); // mobile nav toggle
  const pathname = usePathname();

  // Load saved theme on first render
  useEffect(() => {
    const savedTheme =
      typeof window !== "undefined" ? localStorage.getItem("theme") : null;

    const initialTheme = savedTheme || theme;
    setTheme(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);
  }, []);

  // Change theme + persist to localStorage
  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    if (typeof window !== "undefined") {
      localStorage.setItem("theme", newTheme);
    }
  };

  const formatName = (name) =>
    name.charAt(0).toUpperCase() + name.slice(1);

  // Style active vs inactive nav links
  const navLinkClass = (path) =>
    pathname === path
      ? "btn btn-primary btn-sm md:btn-md"
      : "btn btn-ghost btn-sm md:btn-md";

  return (
    <header className="sticky top-0 z-20 bg-base-100/90 backdrop-blur border-b border-base-200">
      {/* MAIN NAVBAR BAR */}
      <nav className="max-w-6xl mx-auto px-3 md:px-6 h-16 flex items-center justify-between">
        {/* LEFT: Logo + desktop links + mobile hamburger */}
        <div className="flex items-center gap-3 flex-1">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="text-lg md:text-2xl font-extrabold tracking-tight">
              🚀 Ghost Fund
            </span>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-2 ml-4">
            <Link href="/" className={navLinkClass("/")}>
              Home
            </Link>
            <Link href="/dashboard" className={navLinkClass("/dashboard")}>
              Dashboard
            </Link>
          </div>

          {/* Mobile hamburger (left side) */}
          <button
            type="button"
            className="btn btn-ghost btn-square md:hidden ml-auto"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? (
              // Close icon
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                stroke="currentColor"
                fill="none"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              // Hamburger icon
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                stroke="currentColor"
                fill="none"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* RIGHT: Theme controls (all screen sizes) */}
        <div className="flex items-center gap-2">
          {/* Current theme badge (hide info text on very small screens) */}
          <span className="hidden xs:flex badge badge-outline gap-2 px-3 py-3 text-[10px] md:text-sm">
            <span className="w-3 h-3 rounded-full bg-primary" />
            <span className="hidden sm:inline">Theme:</span>
            <span className="font-semibold">{formatName(theme)}</span>
          </span>

          {/* Theme dropdown */}
          <div className="dropdown dropdown-end">
            <label
              tabIndex={0}
              className="btn btn-outline btn-sm md:btn-md gap-2"
            >
              🎨
              <span className="hidden sm:inline">Theme</span>
            </label>

            <ul
              tabIndex={0}
              className="
                dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box
                max-h-80 overflow-y-auto mt-2
                w-64 max-w-[90vw]
                z-[30]
              "
            >
              {themes.map((t) => {
                const isActive = t === theme;
                return (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => changeTheme(t)}
                      className={`flex items-center justify-between text-sm capitalize ${
                        isActive ? "bg-primary text-primary-content" : ""
                      }`}
                    >
                      <span>{t}</span>
                      {isActive && (
                        <span className="badge badge-xs border-0 bg-primary-content text-primary text-[10px]">
                          Active
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </nav>

      {/* MOBILE DROPDOWN MENU (LEFT, FULL-WIDTH) */}
      {menuOpen && (
        <div className="md:hidden border-t border-base-200 bg-base-100/95">
          <div className="max-w-6xl mx-auto px-3 py-2">
            <nav className="flex flex-col gap-1">
              <Link
                href="/"
                className="btn btn-ghost justify-start"
                onClick={() => setMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/dashboard"
                className="btn btn-ghost justify-start"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
