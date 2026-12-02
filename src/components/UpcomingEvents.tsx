"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, CalendarDays, ArrowRight } from "lucide-react";

interface TravelEvent {
  _id: string;
  title: string;
  country: string;
  location: string;
  startDate: string;
  eventType: string;
  thumbnail: string;
}

export default function UpcomingEvents() {
  const [events, setEvents] = useState<TravelEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/events?limit=6`
        );

        if (!response.ok) {
          throw new Error("Unable to load travel events.");
        }

        const data = await response.json();

        // Supports either an array or { events: [...] } response.
        setEvents(Array.isArray(data) ? data : data.events ?? []);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-6">

        {/* Section Heading */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
              Upcoming Travel Events
            </h2>

            <p className="mt-2 text-sm text-slate-500">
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

        {/* Loading */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <p className="rounded-lg bg-red-50 p-5 text-center text-red-600">
            {error}
          </p>
        )}

        {/* Empty State */}
        {!loading && !error && events.length === 0 && (
          <p className="rounded-lg bg-white p-8 text-center text-slate-500">
            No upcoming travel events yet. Be the first to create one!
          </p>
        )}

        {/* Event Cards */}
        {!loading && !error && events.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((event) => (
              <article
                key={event._id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={event.thumbnail}
                    alt={event.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />

                  <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-700 shadow">
                    {event.eventType}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-bold text-slate-900">
                    {event.title}
                  </h3>

                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} className="text-teal-700" />
                    {event.location}, {event.country}
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays size={16} className="text-teal-700" />
                    {new Date(event.startDate).toLocaleDateString("en-GB")}
                  </div>

                  <Link
                    href={`/events/${event._id}`}
                    className="mt-5 block rounded-lg bg-teal-700 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-teal-800"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <Link
          href="/events"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 sm:hidden"
        >
          View All Events <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}