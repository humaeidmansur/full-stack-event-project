
"use client";

import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "../lib/auth-client";
import { Send, Moon, Sun, Menu, X, UserRound } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Events", href: "/events" },
  { name: "Create Event", href: "/create-event" },
  { name: "Join Event", href: "/dashboard/joined-events" },
  { name: "Dashboard", href: "/dashboard" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { data: session, isPending } = useSession();

  // Hide Navbar on Login page
  if (pathname === "/login") {
    return null;
  }

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white transition-colors duration-300 dark:border-slate-700 dark:bg-slate-950">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-5">

        {/* Mobile Menu + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800 md:hidden"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2"
          >
            <Send className="h-6 w-6 -rotate-12 fill-teal-600 text-teal-600" />

            <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              TravelEvents
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 text-sm font-semibold md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-slate-700 transition hover:text-teal-600 dark:text-slate-200 dark:hover:text-teal-400"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            disabled={!mounted}
            className="rounded-full p-2 text-slate-700 transition hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800"
          >
            {mounted ? (
              theme === "dark" ? (
                <Sun size={20} />
              ) : (
                <Moon size={20} />
              )
            ) : (
              <span className="block h-5 w-5" />
            )}
          </button>

{/* Profile Picture */}
<Link
  href="/profile"
  title="My Profile"
  aria-label="Open my profile"
  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-teal-600 bg-slate-100 transition hover:ring-2 hover:ring-teal-400 dark:bg-slate-800"
>
  {session?.user?.image ? (
    <Image
      src={session.user.image}
      alt="Profile"
      width={36}
      height={36}
      className="h-full w-full object-cover"
    />
  ) : (
    <UserRound size={20} className="text-slate-600 dark:text-white" />
  )}
</Link>

          {!isPending && (
            <Link
              href={session?.user ? "/dashboard" : "/login"}
              className=" hidden sm:flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              {session?.user ? "Dashboard" : "Login"}
            </Link>
          )}
        </div>

        {/* Mobile Dropdown */}
        {menuOpen && (
          <div className="absolute left-0 top-full w-64 rounded-b-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
