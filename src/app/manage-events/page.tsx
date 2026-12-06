"use client";
import { getAuthToken } from "../../lib/auth-client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "../../lib/auth-client";
import {
  CalendarDays,
  MapPin,
  Pencil,
  Trash2,
  Plus,
  LayoutDashboard,
  Plane,
  Users,
  UserRound,
  Loader2,
} from "lucide-react";

interface TravelEvent {
  _id: string;
  title: string;
  country: string;
  location: string;
  startDate: string;
  endDate: string;
  eventType: string;
  thumbnail: string;
  description: string;
  maxParticipants: number;
  participants?: string[];
  creatorEmail?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function ManageEventsPage() {
  const router = useRouter();

  // Check Better Auth session
  const { data: session, isPending: sessionLoading } = useSession();

  const [events, setEvents] = useState<TravelEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Redirect users who are not logged in
  useEffect(() => {
    if (!sessionLoading && !session?.user) {
      router.replace("/login");
    }
  }, [session, sessionLoading, router]);

  // Fetch events created by the logged-in user
  useEffect(() => {
    if (sessionLoading || !session?.user?.email) return;

    const userEmail = session.user.email;

    let active = true;

    async function fetchMyEvents() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/events?creatorEmail=${encodeURIComponent(userEmail)}`,
          {
            cache: "no-store",
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load your events.");
        }

        const data = await response.json();

        const allEvents: TravelEvent[] = Array.isArray(data)
          ? data
          : data.events || [];

        // Only show events created by the current user.
        const myEvents = allEvents.filter(
          (event) =>
            event.creatorEmail?.toLowerCase() ===
            userEmail.toLowerCase()
        );

        if (active) {
          setEvents(myEvents);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyEvents();

    return () => {
      active = false;
    };
  }, [session, sessionLoading]);

  // Delete event
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this travel event?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      const token = await getAuthToken();

      const response = await fetch(`${API_URL}/events/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete event.");
      }

      setEvents((previousEvents) =>
        previousEvents.filter((event) => event._id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete this event."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Show loading screen while checking authentication or loading events
  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex items-center gap-3 text-teal-700 dark:text-teal-400">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="font-medium">Loading your events...</span>
        </div>
      </main>
    );
  }

  // Prevent rendering private content when logged out
  if (!session?.user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">

        {/* Dashboard Sidebar */}
        <aside className="w-full border-b border-gray-200 bg-white p-5 md:min-h-screen md:w-64 md:border-r md:border-b-0 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h2>

          <nav className="space-y-2">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>

            <Link
              href="/create-event"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <Plus size={18} />
              Create Event
            </Link>

            <Link
              href="/manage-events"
              className="flex items-center gap-3 rounded-lg bg-teal-700 px-4 py-3 text-sm font-semibold text-white"
            >
              <Plane size={18} />
              Manage Events
            </Link>

            <Link
              href="/dashboard/joined-events"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <Users size={18} />
              Joined Events
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <UserRound size={18} />
              Profile
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 flex-1 p-5 md:p-8">

          {/* Heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 md:text-3xl dark:text-white">
                Manage My Travel Events
              </h1>

              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                View, update or delete the events you have created.
              </p>
            </div>

            <Link
              href="/create-event"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              <Plus size={18} />
              Create Event
            </Link>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Event Count */}
          <div className="mb-5 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <CalendarDays size={17} />
            <span>
              You have created{" "}
              <strong className="text-gray-900 dark:text-white">
                {events.length}
              </strong>{" "}
              {events.length === 1 ? "event" : "events"}.
            </span>
          </div>

          {/* Events Table */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            {events.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">

                  <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    <tr>
                      <th className="px-5 py-4 font-semibold">#</th>
                      <th className="px-5 py-4 font-semibold">
                        Event Title
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Destination
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Date
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Participants
                      </th>
                      <th className="px-5 py-4 text-center font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {events.map((event, index) => (
                      <tr
                        key={event._id}
                        className="transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
                      >
                        <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                          {index + 1}
                        </td>

                        <td className="px-5 py-4">
                          <div className="font-semibold text-gray-900 dark:text-white">
                            {event.title}
                          </div>
                          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {event.eventType}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                            <MapPin
                              size={15}
                              className="text-teal-700 dark:text-teal-400"
                            />
                            {event.country}
                          </div>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">
                          {formatDate(event.startDate)}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">
                          {event.participants?.length ?? 0} /{" "}
                          {event.maxParticipants}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-2">

                            {/* Edit Button */}
                            <Link
                              href={`/edit-event/${event._id}`}
                              title="Edit Event"
                              className="rounded-lg bg-teal-700 p-2 text-white transition hover:bg-teal-800"
                            >
                              <Pencil size={16} />
                            </Link>

                            {/* Delete Button */}
                            <button
                              onClick={() => handleDelete(event._id)}
                              disabled={deletingId === event._id}
                              title="Delete Event"
                              className="rounded-lg bg-red-600 p-2 text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId === event._id ? (
                                <Loader2
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            ) : (
              /* Empty State */
              <div className="px-5 py-16 text-center">
                <Plane className="mx-auto h-12 w-12 text-gray-400" />

                <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                  No Events Created Yet
                </h3>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Start creating travel events and invite others to join.
                </p>

                <Link
                  href="/create-event"
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800"
                >
                  <Plus size={18} />
                  Create Your First Event
                </Link>
              </div>
            )}
          </div>

        </section>
      </div>
    </main>
  );
}