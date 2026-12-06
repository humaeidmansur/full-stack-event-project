"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession, getAuthToken } from "../../../lib/auth-client";
import { CalendarDays, MapPin, LogOut, Loader2 } from "lucide-react";

interface JoinedEvent {
  _id: string;
  title: string;
  country: string;
  location: string;
  startDate: string;
  endDate: string;
  thumbnail: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function JoinedEventsPage() {
  const router = useRouter();

  const { data: session, isPending: sessionLoading } = useSession();

  const [events, setEvents] = useState<JoinedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Redirect users who are not logged in
  useEffect(() => {
    if (!sessionLoading && !session?.user) {
      router.replace("/login");
    }
  }, [session, sessionLoading, router]);

  // Fetch joined events after authentication
  useEffect(() => {
    if (sessionLoading || !session?.user) return;

    const controller = new AbortController();

    async function fetchJoinedEvents() {
      try {
        setLoading(true);
        setError("");

        const token = await getAuthToken();

        if (!token) {
          throw new Error("Authentication token is missing. Please log in again.");
        }

        const response = await fetch(`${API_URL}/joined-events`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Your session has expired. Please log in again."
              : "Could not load joined events."
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid joined events response.");
        }

        setEvents(data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchJoinedEvents();

    return () => controller.abort();
  }, [session, sessionLoading]);

  // Leave a travel event
  async function handleLeave(eventId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to leave this travel event?"
    );

    if (!confirmed) return;

    try {
      setLeavingId(eventId);
      setError("");

      const token = await getAuthToken();

      if (!token) {
        throw new Error("Authentication token is missing. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/events/${eventId}/leave`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not leave this event."
        );
      }

      setEvents((previousEvents) =>
        previousEvents.filter((event) => event._id !== eventId)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLeavingId(null);
    }
  }

  // Show loading screen while checking authentication or fetching events
  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </main>
    );
  }

  // Prevent rendering private content when logged out
  if (!session?.user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            My Joined Travel Events
          </h1>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            All the travel events you have joined.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {!error && events.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              You have not joined any events yet.
            </h2>

            <p className="mt-2 text-slate-500">
              Explore upcoming travel events and join your next adventure.
            </p>

            <Link
              href="/events"
              className="mt-5 inline-flex rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white"
            >
              Explore Events
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {events.map((event) => (
            <article
              key={event._id}
              className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row dark:border-slate-800 dark:bg-slate-900"
            >
              <Link
                href={`/events/${event._id}`}
                className="relative h-48 w-full shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-48"
              >
                <Image
                  src={event.thumbnail || "/images/event-placeholder.jpg"}
                  alt={event.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 192px"
                  className="object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-center">
                <Link
                  href={`/events/${event._id}`}
                  className="text-lg font-bold text-slate-900 hover:text-teal-700 dark:text-white"
                >
                  {event.title}
                </Link>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <MapPin size={16} />
                  {event.location}, {event.country}
                </p>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <CalendarDays size={16} />
                  {new Date(event.startDate).toLocaleDateString()} –{" "}
                  {new Date(event.endDate).toLocaleDateString()}
                </p>

                <span className="mt-3 w-fit rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
                  Joined
                </span>
              </div>

              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => handleLeave(event._id)}
                  disabled={leavingId === event._id}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:w-auto dark:border-red-900 dark:hover:bg-red-950"
                >
                  {leavingId === event._id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <LogOut size={16} />
                  )}

                  Leave Event
                </button>
              </div>
            </article>
          ))}
        </div>

        {!error && events.length > 0 && (
          <p className="mt-5 text-sm text-slate-500">
            Total joined events: {events.length}
          </p>
        )}
      </div>
    </main>
  );
}