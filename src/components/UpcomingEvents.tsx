"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, CalendarDays, ArrowRight } from "lucide-react";
import { getAllUpcomingEvents, type TravelEvent } from "../lib/api";

export default function UpcomingEvents() {
  const [events, setEvents] = useState<TravelEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEvents() {
      try {
        const data = await getAllUpcomingEvents();
        setEvents(data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong.",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  return (
    <section className="bg-slate-50 py-16 transition-colors duration-300 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">
              Upcoming Travel Events
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Find your next adventure and travel together.
            </p>
          </div>

          <Link
            href="/events"
            className="hidden items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900 sm:flex"
          >
            View All <ArrowRight size={17} />
          </Link>
        </div>

        {/* Loading Animation */}
        {loading && (
          <div className="flex min-h-[40vh] items-center justify-center gap-3">
            <span className="loading loading-infinity loading-xs"></span>
            <span className="loading loading-infinity loading-sm"></span>
            <span className="loading loading-infinity loading-md"></span>
            <span className="loading loading-infinity loading-lg"></span>
            <span className="loading loading-infinity loading-xl"></span>
          </div>
        )}

        {/* Error Message */}
        {!loading && error && (
          <p className="rounded-lg bg-red-50 p-5 text-center text-red-600 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </p>
        )}

        {/* Empty State */}
        {!loading && !error && events.length === 0 && (
          <p className="rounded-lg bg-white p-8 text-center text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            No upcoming travel events yet. Be the first to create one!
          </p>
        )}

        {/* Event Cards */}
        {!loading && !error && events.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((event) => (
              <article
                key={String(event._id)}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={String(event.thumbnail ?? "")}
                    alt={String(event.title ?? "")}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 hover:scale-105"
                  />

                  <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-700 shadow">
                    {String(event.eventType ?? "")}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {String(event.title ?? "")}
                  </h3>

                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <MapPin
                      size={16}
                      className="text-teal-700 dark:text-teal-400"
                    />
                    {String(event.location ?? "")},{" "}
                    {String(event.country ?? "")}
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <CalendarDays
                      size={16}
                      className="text-teal-700 dark:text-teal-400"
                    />
                    {new Date(event.startDate).toLocaleDateString("en-GB")}
                  </div>

                  <Link
                    href={`/events/${event._id}`}
                    className="mt-5 block rounded-lg bg-teal-700 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                  >
                    View Event
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Mobile View All */}
        <Link
          href="/events"
          className="mt-8 text-center text-sm font-semibold text-teal-700 hover:text-teal-900 sm:hidden"
        >
          View All Events
        </Link>
      </div>
    </section>
  );
}