
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
  return (
    <section
      className="relative flex min-h-120 items-center overflow-hidden bg-cover bg-center bg-no-repeat md:min-h-140"
      style={{
        backgroundImage: "url('/images/munich-eibsee.png')",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-linear-to-r from-slate-950/85 via-slate-950/45 to-transparent" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20">
        <div className="max-w-xl text-white">
          {/* <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-sm">
            Discover • Connect • Explore
          </span> */}

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">
            Explore the World
            <br />
            Together
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-100 sm:text-lg">
            Join exciting travel events, meet fellow travelers,
            and discover amazing places around the world.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-6 py-3 font-semibold text-white transition hover:bg-teal-600"
            >
              Explore Events
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/create-event"
              className="rounded-lg border border-white/80 px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-slate-900"
            >
              Create Event
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
