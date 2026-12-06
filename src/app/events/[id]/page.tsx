"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useSession, getAuthToken } from "../../../lib/auth-client";
import {
  MapPin,
  CalendarDays,
  Clock,
  Users,
  ArrowLeft,
  UserRound,
  Plane,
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
  createdAt?: string;
  participants?: string[];
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function EventDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const { data: session, isPending: sessionPending } = useSession();

  const eventId = params.id as string;

  const [event, setEvent] = useState<TravelEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinMessage, setJoinMessage] = useState("");

  // Fetch selected event
  useEffect(() => {
    async function fetchEvent() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/events`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load event details.");
        }

        const data = await response.json();

        const events: TravelEvent[] = Array.isArray(data)
          ? data
          : data.events || [];

        const selectedEvent = events.find(
          (item) => item._id === eventId
        );

        if (!selectedEvent) {
          throw new Error("Travel event not found.");
        }

        setEvent(selectedEvent);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    if (eventId) {
      fetchEvent();
    }
  }, [eventId]);

  // Join event
  async function handleJoinEvent() {
    if (sessionPending || joining) return;

    if (!session?.user) {
      router.push(
        `/login?callbackURL=${encodeURIComponent(
          window.location.pathname
        )}`
      );
      return;
    }

    try {
      setJoining(true);
      setJoinMessage("");

      const token = await getAuthToken();

      if (!token) {
        throw new Error(
          "Authentication token is required. Please log in again."
        );
      }

      const response = await fetch(
        `${API_URL}/events/${eventId}/join`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to join event."
        );
      }

      router.push("/dashboard/joined-events");
      router.refresh();
    } catch (err) {
      setJoinMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setJoining(false);
    }
  }

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Calculate trip duration
  const calculateDuration = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);

    const difference =
      Math.ceil(
        (endDate.getTime() - startDate.getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    return `${difference} ${difference === 1 ? "Day" : "Days"}`;
  };

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-8 w-40 rounded bg-gray-200 dark:bg-gray-800" />

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div className="h-100 rounded-2xl bg-gray-200 dark:bg-gray-800" />

            <div className="space-y-5">
              <div className="h-10 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-5 w-1/2 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-32 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-20 rounded bg-gray-200 dark:bg-gray-800" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !event) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm dark:bg-gray-900">
          <Plane className="mx-auto mb-4 h-12 w-12 text-teal-600" />

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Event Not Found
          </h1>

          <p className="mt-3 text-gray-600 dark:text-gray-400">
            {error || "We couldn't find this travel event."}
          </p>

          <Link
            href="/events"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800"
          >
            <ArrowLeft size={18} />
            Back to Events
          </Link>
        </div>
      </main>
    );
  }

  const participants = event.participants?.length ?? 0;

  const imageUrl =
    typeof event.thumbnail === "string" &&
    event.thumbnail.trim()
      ? event.thumbnail
      : "/images/event-placeholder.jpg";

  const alreadyJoined =
    !!session?.user &&
    event.participants?.includes(session.user.id);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/events"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-teal-700 dark:text-gray-300 dark:hover:text-teal-400"
        >
          <ArrowLeft size={18} />
          Back to Events
        </Link>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Event Image */}
          <div>
            <div className="relative h-75 overflow-hidden rounded-2xl md:h-112.5">
              <Image
                src={imageUrl}
                alt={event.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {/* Image Gallery */}
            <div className="mt-4 grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="relative h-20 overflow-hidden rounded-xl"
                >
                  <Image
                    src={imageUrl}
                    alt={`${event.title} gallery image ${item}`}
                    fill
                    sizes="25vw"
                    className="object-cover transition hover:scale-110"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Event Information */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 md:text-4xl dark:text-white">
              {event.title}
            </h1>

            <div className="mt-5 flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <MapPin className="h-5 w-5 text-teal-700 dark:text-teal-400" />
              <span>
                {event.country}
                {event.location ? `, ${event.location}` : ""}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <CalendarDays className="h-5 w-5 text-teal-700 dark:text-teal-400" />
              <span>
                {formatDate(event.startDate)} –{" "}
                {formatDate(event.endDate)}
              </span>
            </div>

            <div className="mt-4">
              <span className="rounded-full bg-teal-100 px-4 py-1.5 text-sm font-semibold text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
                {event.eventType}
              </span>
            </div>

            <section className="mt-7">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                About This Event
              </h2>

              <p className="mt-3 leading-7 text-gray-600 dark:text-gray-300">
                {event.description}
              </p>
            </section>

            {/* Event Information Cards */}
            <div className="mt-7 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-gray-200 bg-white p-4 text-center dark:border-gray-800 dark:bg-gray-900">
                <UserRound className="mx-auto h-6 w-6 text-teal-700 dark:text-teal-400" />

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Trip Type
                </p>

                <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                  {event.eventType}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-4 text-center dark:border-gray-800 dark:bg-gray-900">
                <Clock className="mx-auto h-6 w-6 text-teal-700 dark:text-teal-400" />

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Duration
                </p>

                <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                  {calculateDuration(
                    event.startDate,
                    event.endDate
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-4 text-center dark:border-gray-800 dark:bg-gray-900">
                <Users className="mx-auto h-6 w-6 text-teal-700 dark:text-teal-400" />

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Participants
                </p>

                <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                  {participants} / {event.maxParticipants}
                </p>
              </div>
            </div>

            {/* Join Event Button */}
            <button
              onClick={handleJoinEvent}
              disabled={joining || sessionPending || alreadyJoined}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-6 py-3.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Users size={19} />
              {alreadyJoined
                ? "Already Joined"
                : joining
                  ? "Joining..."
                  : "Join Event"}
            </button>

            {joinMessage && (
              <p className="mt-3 text-center text-sm text-red-600">
                {joinMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function EventDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
          Loading event details...
        </div>
      }
    >
      <EventDetailsContent />
    </Suspense>
  );
}