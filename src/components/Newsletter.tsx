import { Mail } from "lucide-react";

export default function Newsletter() {
  return (
    <section className="bg-teal-800 px-6 py-16">
      <div className="mx-auto max-w-3xl text-center text-white">

        <Mail className="mx-auto mb-4" size={38} />

        <h2 className="text-3xl font-extrabold">
          Never Miss an Adventure
        </h2>

        <p className="mt-3 text-teal-100">
          Subscribe to discover exciting travel events and destinations.
        </p>

        <form className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
          <input
            type="email"
            placeholder="Enter your email address"
            required
            className="min-w-0 flex-1 rounded-lg bg-white px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-teal-300"
          />

          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-950"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}