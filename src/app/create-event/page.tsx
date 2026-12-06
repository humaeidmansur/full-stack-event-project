"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, getAuthToken } from "../../lib/auth-client";
import {
  LayoutDashboard,
  PlusCircle,
  CalendarDays,
  Users,
  User,
  Image as ImageIcon,
  LoaderCircle,
} from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Returns today's date in local YYYY-MM-DD format.
// This function is called only inside event handlers.
const getTodayDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function CreateEventPage() {
  const router = useRouter();

  // Check authentication
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  const [formData, setFormData] = useState({
    title: "",
    country: "",
    location: "",
    eventType: "",
    startDate: "",
    endDate: "",
    thumbnail: "",
    description: "",
    maxParticipants: "10",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    const creatorEmail = session?.user?.email;
    if (!creatorEmail) {
      toast.error("You must be signed in to create an event.");
      return;
    }

    const today = getTodayDate();

    if (formData.startDate < today) {
      toast.error("The event start date must be in the future.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      toast.error("The end date cannot be before the start date.");
      return;
    }

    if (Number(formData.maxParticipants) < 1) {
      toast.error("Maximum participants must be at least 1.");
      return;
    }

    try {
      setLoading(true);

      const eventData = {
        ...formData,
        creatorEmail,
        maxParticipants: Number(formData.maxParticipants),
        createdAt: new Date().toISOString(),
      };

      const token = await getAuthToken();

      if (!token) {
        throw new Error(
          "Authentication token is required. Please log in again."
        );
      }

      const response = await fetch(`${API_URL}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify(eventData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create event.");
      }

      toast.success("Event created successfully!");

      setTimeout(() => {
        router.push("/events");
        router.refresh();
      }, 1200);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-teal-900";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200";

  // Show loading screen while checking authentication
  if (isPending || !session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme="colored"
        />
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
          <LoaderCircle size={24} className="animate-spin text-teal-600" />
          <span className="text-sm font-medium">
            Checking authentication...
          </span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="colored"
      />

      <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row">

        {/* Dashboard Sidebar */}
        <aside className="h-fit w-full rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:w-60">
          <h2 className="mb-5 text-lg font-bold text-slate-900 dark:text-white">
            Dashboard
          </h2>

          <nav className="space-y-2">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>

            <Link
              href="/create-event"
              className="flex items-center gap-3 rounded-lg bg-teal-700 px-4 py-3 text-sm font-semibold text-white"
            >
              <PlusCircle size={18} />
              Create Event
            </Link>

            <Link
              href="/manage-events"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <CalendarDays size={18} />
              Manage Events
            </Link>

            <Link
              href="/joined-events"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Users size={18} />
              Joined Events
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <User size={18} />
              Profile
            </Link>
          </nav>
        </aside>

        {/* Create Event Form */}
        <section className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Create a Travel Event
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Organize a trip and invite others to join you.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Event Title */}
            <div>
              <label htmlFor="title" className={labelClass}>
                Event Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Vietnam Backpacking Trip"
                className={inputClass}
                required
              />
            </div>

            {/* Destination */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="country" className={labelClass}>
                  Destination Country <span className="text-red-500">*</span>
                </label>
                <input
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  placeholder="e.g. Japan"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="location" className={labelClass}>
                  City / Location <span className="text-red-500">*</span>
                </label>
                <input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Tokyo"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Event Type */}
            <div>
              <label htmlFor="eventType" className={labelClass}>
                Event Type <span className="text-red-500">*</span>
              </label>
              <select
                id="eventType"
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select event type</option>
                <option value="Adventure">Adventure</option>
                <option value="Cultural">Cultural</option>
                <option value="Hiking">Hiking</option>
                <option value="Nature">Nature</option>
                <option value="Historical">Historical</option>
                <option value="City Tour">City Tour</option>
                <option value="Beach">Beach</option>
              </select>
            </div>

            {/* Dates */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="startDate" className={labelClass}>
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="startDate"
                  name="startDate"
                  type="date"
                  min={undefined}
                  value={formData.startDate}
                  onFocus={(e) => {
                    e.currentTarget.min = getTodayDate();
                  }}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="endDate" className={labelClass}>
                  End Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="endDate"
                  name="endDate"
                  type="date"
                  min={formData.startDate || undefined}
                  value={formData.endDate}
                  onFocus={(e) => {
                    e.currentTarget.min =
                      formData.startDate || getTodayDate();
                  }}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Thumbnail */}
            <div>
              <label htmlFor="thumbnail" className={labelClass}>
                Thumbnail Image URL <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <ImageIcon
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="thumbnail"
                  name="thumbnail"
                  type="url"
                  value={formData.thumbnail}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className={`${inputClass} pl-10`}
                  required
                />
              </div>
            </div>

            {/* Maximum Participants */}
            <div>
              <label htmlFor="maxParticipants" className={labelClass}>
                Maximum Participants <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Users
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="maxParticipants"
                  name="maxParticipants"
                  type="number"
                  min="1"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  className={`${inputClass} pl-10`}
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className={labelClass}>
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the trip, itinerary, highlights, and other important details..."
                rows={5}
                className={inputClass}
                required
              />
            </div>

            {/* Status Message */}
            {message && (
              <p
                role="status"
                className={`rounded-lg p-3 text-sm ${
                  message.includes("successfully")
                    ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                    : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                }`}
              >
                {message}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating Event...
                </>
              ) : (
                <>
                  <PlusCircle size={18} />
                  Create Event
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}