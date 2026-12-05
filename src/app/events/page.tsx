"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  MapPin,
  CalendarDays,
  ArrowRight,
  Filter,
} from "lucide-react";

import {
  getAllUpcomingEvents,
  type TravelEvent,
} from "../../lib/api";

export default function EventsPage() {
  const [events, setEvents] = useState<TravelEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [search, setSearch] = useState<string>("");
  const [selectedCountry, setSelectedCountry] =
    useState<string>("All Countries");
  const [selectedType, setSelectedType] =
    useState<string>("All Types");

  // Fetch upcoming events
  useEffect(() => {
    let isMounted = true;

    async function fetchEvents() {
      try {
        const data = await getAllUpcomingEvents();

        if (isMounted) {
          setEvents(data);
        }
      } catch (error: unknown) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  // Get unique countries
  const countries = useMemo(() => {
    return Array.from(
      new Set(events.map((event) => event.country))
    ).filter(Boolean);
  }, [events]);

  // Get unique event types
  const eventTypes = useMemo(() => {
    return Array.from(
      new Set(events.map((event) => event.eventType))
    ).filter(Boolean);
  }, [events]);

  // Search and filter events
  const filteredEvents = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return events.filter((event) => {
      const title = String(event.title ?? "").toLowerCase();
      const country = String(event.country ?? "").toLowerCase();
      const location = String(event.location ?? "").toLowerCase();

      const matchesSearch =
        title.includes(searchText) ||
        country.includes(searchText) ||
        location.includes(searchText);

      const matchesCountry =
        selectedCountry === "All Countries" ||
        event.country === selectedCountry;

      const matchesType =
        selectedType === "All Types" ||
        event.eventType === selectedType;

      return matchesSearch && matchesCountry && matchesType;
    });
  }, [events, search, selectedCountry, selectedType]);

  // Format event date
  function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // Reset filters
  function clearFilters() {
    setSearch("");
    setSelectedCountry("All Countries");
    setSelectedType("All Types");
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 transition-colors duration-300 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6">

        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white md:text-4xl">
            Upcoming Travel Events
          </h1>

          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Discover and join exciting travel events around the world.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          {/* Search */}
          <div className="relative md:col-span-2">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search destination or event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-teal-900"
            />
          </div>

          {/* Country Filter */}
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="All Countries">All Countries</option>

            {countries.map((country) => (
              <option key={String(country)} value={String(country)}>
                {String(country)}
              </option>
            ))}
          </select>

          {/* Event Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="All Types">All Types</option>

            {eventTypes.map((type) => (
              <option key={String(type)} value={String(type)}>
                {String(type)}
              </option>
            ))}
          </select>
        </div>

        {/* Results Information */}
        {!loading && !error && (
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <Filter size={17} />
              {filteredEvents.length} travel events found
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-teal-700 hover:text-teal-900 dark:text-teal-400"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
              />
            ))}
          </div>
        )}

        {/* Error Message */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-8 text-center text-red-600 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredEvents.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
            <Search
              size={40}
              className="mx-auto mb-4 text-slate-400"
            />

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              No Travel Events Found
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Try another destination or change your filters.
            </p>
          </div>
        )}

        {/* Event Cards */}
        {!loading && !error && filteredEvents.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <article
                key={String(event._id)}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Event Image */}
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={
                      typeof event.thumbnail === "string" &&
                      event.thumbnail.trim()
                        ? event.thumbnail
                        : "/images/event-placeholder.jpg"
                    }
                    alt={String(event.title ?? "Travel event")}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 hover:scale-105"
                  />

                  <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-700 shadow">
                    {String(event.eventType ?? "")}
                  </span>
                </div>

                {/* Event Information */}
                <div className="p-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {String(event.title ?? "")}
                  </h2>

                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <MapPin
                      size={16}
                      className="text-teal-700 dark:text-teal-400"
                    />

                    {[event.location, event.country]
                      .map((value) => (value == null ? "" : String(value)))
                      .filter(Boolean)
                      .join(", ")}
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <CalendarDays
                      size={16}
                      className="text-teal-700 dark:text-teal-400"
                    />

                    {formatDate(event.startDate)}
                  </div>

                  <Link
                    href={`/events/${String(event._id)}`}
                    className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-teal-700 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}