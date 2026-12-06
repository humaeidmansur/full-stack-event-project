import Link from "next/link";
import { Home, Compass, MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-slate-50 px-6 py-16 dark:bg-slate-950">
      {/* Background Decorations */}
      <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl dark:bg-teal-900/20" />

      <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl dark:bg-blue-900/20" />

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        {/* Icon */}
        <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400">
          <Compass size={48} strokeWidth={1.5} />
        </div>

        {/* 404 */}
        <h1 className="text-8xl font-extrabold tracking-tight text-teal-700 sm:text-9xl dark:text-teal-500">
          404
        </h1>

        <h2 className="mt-5 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Lost Your Way?
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-slate-600 dark:text-slate-400">
          Looks like this destination does not exist. Do not worry!
          Every great journey starts with finding the right direction.
        </p>

        {/* Destination Info */}
        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <MapPin size={18} className="text-teal-600" />
          <span>Your next adventure is waiting for you.</span>
        </div>

        {/* Back to Home */}
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-7 py-3.5 font-semibold text-white shadow-lg shadow-teal-700/20 transition hover:-translate-y-1 hover:bg-teal-800"
          >
            <Home size={19} />
            Back to Home
          </Link>

          <Link
            href="/events"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-7 py-3.5 font-semibold text-slate-700 transition hover:-translate-y-1 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:text-slate-300 dark:hover:text-teal-400"
          >
            <Compass size={19} />
            Explore Events
          </Link>
        </div>

        <p className="mt-12 text-xs text-slate-400">
          TravelEvents — Discover. Connect. Explore.
        </p>
      </div>
    </main>
  );
}