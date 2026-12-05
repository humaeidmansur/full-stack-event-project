"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Send } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();

  // Hide Footer on Login page
  if (pathname === "/login") {
    return null;
  }

  return (
    <footer className="bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 md:grid-cols-4">
        {/* Brand */}
        <div>
          <Link href="/" className="flex items-center gap-2">
            <Send className="h-6 w-6 -rotate-12 text-teal-400" />

            <span className="text-xl font-extrabold">TravelEvents</span>
          </Link>

          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Discover amazing destinations, meet fellow travelers and explore the
            world together.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-4 font-bold">Quick Links</h3>

          <div className="flex flex-col gap-3 text-sm text-slate-400">
            <Link href="/" className="hover:text-teal-400">
              Home
            </Link>
            <Link href="/events" className="hover:text-teal-400">
              Events
            </Link>
            <Link href="/create-event" className="hover:text-teal-400">
              Create Event
            </Link>
          </div>
        </div>

        {/* Account */}
        <div>
          <h3 className="mb-4 font-bold">Your Account</h3>

          <div className="flex flex-col gap-3 text-sm text-slate-400">
            <Link href="/login" className="hover:text-teal-400">
              Login
            </Link>
            <Link href="/register" className="hover:text-teal-400">
              Register
            </Link>
            <Link href="/dashboard" className="hover:text-teal-400">
              Dashboard
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-4 font-bold">Travel With Us</h3>

          <p className="text-sm leading-relaxed text-slate-400">
            Find your next destination and connect with people who love
            travelling.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-7xl border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
        © 2027 TravelEvents. All rights reserved.
      </div>
    </footer>
  );
}