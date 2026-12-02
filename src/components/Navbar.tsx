"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, Moon, Menu, X } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Events", href: "/events" },
  { name: "Create Event", href: "/create-event" },
  { name: "Join Event", href: "/join-event" },
  { name: "Dashboard", href: "/dashboard" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      {/* Main Navbar */}
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-5">

        {/* Left Side: Mobile Menu + Logo */}
        <div className="flex items-center gap-3">

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          {/* Logo */}
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2"
          >
            <Send className="h-6 w-6 -rotate-12 fill-teal-600 text-teal-600" />

            <span className="text-xl font-extrabold tracking-tight text-slate-900">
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
              className="text-slate-700 transition hover:text-teal-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">

          {/* Theme Button */}
          <button
            type="button"
            aria-label="Toggle dark mode"
            className="rounded-full p-2 text-slate-700 transition hover:bg-slate-100"
          >
            <Moon size={20} />
          </button>

          {/* Login Button */}
          <Link
            href="/login"
            className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            Login
          </Link>
        </div>

        {/* Mobile Dropdown Menu */}
        {menuOpen && (
          <div className="absolute left-0 top-full w-64 rounded-b-xl border border-slate-200 bg-white p-3 shadow-xl md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-teal-50 hover:text-teal-700"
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