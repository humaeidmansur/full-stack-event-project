"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  PlusCircle,
  CalendarDays,
  Users,
  User,
  MapPin,
  CheckCircle2,
} from "lucide-react";

interface JoinedEvent {
  _id: string;
  title: string;
  country: string;
  location: string;
  startDate: string;
  endDate: string;
  thumbnail: string;
}

const dashboardLinks = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Create Event",
    href: "/dashboard/create-event",
    icon: PlusCircle,
  },
  {
    name: "Manage Events",
    href: "/dashboard/manage-events",
    icon: CalendarDays,
  },
  {
    name: "Joined Events",
    href: "/dashboard/joined-events",
    icon: Users,
  },
  {
    name: "Profile",
    href: "/dashboard/profile",
    icon: User,
  },
];

export default function JoinedEventsPage() {
  const [events, setEvents] = useState<JoinedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchJoinedEvents() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/joined-events`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load your joined events.");
        }

        const data = await response.json();

        setEvents(Array.isArray(data) ? data : data.events || []);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchJoinedEvents();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl">
        {/* Dashboard Sidebar */}
        <aside className="hidden min-h-screen w-64 shrink-0 border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:block">
          <h2 className="mb-8 text-xl font-extrabold text-slate-900 dark:text-white">
            Dashboard
          </h2>

          <nav className="space-y-2">
            {dashboardLinks.map((link) => {
              const Icon = link.icon;
              const active = link.href === "/dashboard/joined-events";

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-teal-700 text-white dark:bg-teal-600"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon size={18} />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-5 py-10 md:px-8">
          {/* Page Heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">
              My Joined Travel Events
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              All the travel events you have joined.
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="space-y-5">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
                />
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-xl bg-red-50 p-6 text-center text-red-600 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && events.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
              <Users
                size={42}
                className="mx-auto mb-4 text-slate-400"
              />

              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                No Joined Events Yet
              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Discover exciting destinations and join your first trip!
              </p>

              <Link
                href="/events"
                className="mt-6 inline-block rounded-lg bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Explore Travel Events
              </Link>
            </div>
          )}

          {/* Joined Events */}
          {!loading && !error && events.length > 0 && (
            <div className="space-y-5">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:flex-row"
                >
                  {/* Event Image */}
                  <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-44">
                    <Image
                      src={event.thumbnail}
                      alt={event.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      className="object-cover"
                    />
                  </div>

                  {/* Event Information */}
                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {event.title}
                    </h2>

                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <MapPin
                        size={16}
                        className="text-teal-700 dark:text-teal-400"
                      />
                      {event.location}, {event.country}
                    </div>

                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <CalendarDays
                        size={16}
                        className="text-teal-700 dark:text-teal-400"
                      />
                      {new Date(event.startDate).toLocaleDateString("en-GB")}
                      {" - "}
                      {new Date(event.endDate).toLocaleDateString("en-GB")}
                    </div>
                  </div>

                  {/* Joined Status */}
                  <div className="flex items-center sm:justify-end">
                    <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      <CheckCircle2 size={16} />
                      Joined
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}