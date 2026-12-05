"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "../../lib/auth-client";
import {
  LayoutDashboard,
  Plus,
  Plane,
  Users,
  UserRound,
  MapPin,
  ArrowRight,
  CalendarDays,
  Compass,
  Globe2,
  Sparkles,
  Loader2,
} from "lucide-react";

const dashboardLinks = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    active: true,
  },
  {
    label: "Create Event",
    href: "/create-event",
    icon: Plus,
  },
  {
    label: "Manage Events",
    href: "/manage-events",
    icon: Plane,
  },
  {
    label: "Joined Events",
    href: "/dashboard/joined-events",
    icon: Users,
  },
  {
    label: "Profile",
    href: "/profile",
    icon: UserRound,
  },
];

const quickActions = [
  {
    title: "Create a Travel Event",
    description:
      "Organize your next adventure and invite other travelers.",
    href: "/create-event",
    button: "Create Event",
    icon: Plus,
    color: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400",
  },
  {
    title: "Manage Your Events",
    description:
      "Update your trips, manage details, or remove events.",
    href: "/manage-events",
    button: "Manage Events",
    icon: Plane,
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  },
  {
    title: "Discover Travel Events",
    description:
      "Explore destinations and find your next travel experience.",
    href: "/events",
    button: "Explore Events",
    icon: Compass,
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
  },
];

export default function DashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex items-center gap-3 text-teal-700 dark:text-teal-400">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="font-medium">Loading dashboard...</span>
        </div>
      </main>
    );
  }

if (isPending || !session?.user) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>Loading dashboard...</p>
    </div>
  );
}

  const userName = session.user.name || "Traveler";
  const firstName = userName.split(" ")[0];

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">

        {/* Sidebar */}
        <aside className="w-full border-b border-gray-200 bg-white p-5 md:min-h-screen md:w-64 md:border-r md:border-b-0 dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-8 flex items-center gap-2">
            <Globe2 className="h-6 w-6 text-teal-700 dark:text-teal-400" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Dashboard
            </span>
          </div>

          <p className="mb-3 text-xs font-semibold tracking-wider text-gray-400 uppercase">
            Workspace
          </p>

          <nav className="space-y-2">
            {dashboardLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                    item.active
                      ? "bg-teal-700 text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 rounded-xl bg-teal-50 p-4 dark:bg-teal-950/40">
            <Compass className="mb-3 h-7 w-7 text-teal-700 dark:text-teal-400" />

            <h3 className="font-bold text-gray-900 dark:text-white">
              Ready for an adventure?
            </h3>

            <p className="mt-2 text-xs leading-5 text-gray-600 dark:text-gray-400">
              Discover exciting destinations and connect with travelers.
            </p>

            <Link
              href="/events"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:text-teal-900 dark:text-teal-400"
            >
              Explore now <ArrowRight size={15} />
            </Link>
          </div>
        </aside>

        {/* Main Dashboard */}
        <section className="min-w-0 flex-1 p-5 md:p-8">

          {/* Welcome Section */}
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-400">
                <Sparkles size={16} />
                Your travel workspace
              </p>

              <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                Welcome back, {firstName}!
              </h1>

              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Manage your travel activities and plan your next adventure.
              </p>
            </div>

            <Link
              href="/create-event"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Plus size={18} />
              Create Event
            </Link>
          </div>

          {/* Welcome Banner */}
          <div className="relative mb-8 overflow-hidden rounded-2xl bg-linear-to-r from-teal-800 to-cyan-700 p-6 text-white md:p-9">
            <div className="relative z-10 max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                <Globe2 size={14} />
                Explore the world together
              </span>

              <h2 className="mt-4 text-2xl font-bold md:text-3xl">
                Every journey starts with a new adventure.
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-teal-50">
                Create travel events, meet like-minded people, and discover
                amazing places around the world.
              </p>

              <Link
                href="/events"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-teal-800 transition hover:bg-teal-50"
              >
                Explore Travel Events
                <ArrowRight size={17} />
              </Link>
            </div>

            <Plane className="absolute -right-4 -bottom-8 h-48 w-48 rotate-[-20deg] text-white/10 md:h-64 md:w-64" />
            <Globe2 className="absolute top-5 right-20 h-20 w-20 text-white/10" />
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Quick Actions
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Everything you need to manage your travel activities.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <div
                    key={action.title}
                    className="rounded-xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${action.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <h3 className="mt-5 font-bold text-gray-900 dark:text-white">
                      {action.title}
                    </h3>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500 dark:text-gray-400">
                      {action.description}
                    </p>

                    <Link
                      href={action.href}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-teal-700 transition hover:gap-3 dark:text-teal-400"
                    >
                      {action.button}
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Travel Activity Section */}
          <div className="grid gap-6 lg:grid-cols-2">

            {/* My Events */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">
                    My Travel Events
                  </h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Manage the events you organize.
                  </p>
                </div>

                <div className="rounded-lg bg-teal-100 p-2 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400">
                  <CalendarDays size={20} />
                </div>
              </div>

              <div className="mt-6 flex items-center gap-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                <div className="rounded-lg bg-white p-3 text-teal-700 shadow-sm dark:bg-gray-900 dark:text-teal-400">
                  <Plane size={23} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Organize Your Next Trip
                  </h3>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Create and manage your own travel events.
                  </p>
                </div>
              </div>

              <Link
                href="/manage-events"
                className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-teal-700 px-4 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-950/40"
              >
                Manage My Events
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Joined Events */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">
                    Joined Travel Events
                  </h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Keep track of your travel plans.
                  </p>
                </div>

                <div className="rounded-lg bg-blue-100 p-2 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
                  <Users size={20} />
                </div>
              </div>

              <div className="mt-6 flex items-center gap-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                <div className="rounded-lg bg-white p-3 text-blue-700 shadow-sm dark:bg-gray-900 dark:text-blue-400">
                  <MapPin size={23} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Find Your Next Journey
                  </h3>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Discover events and join other travelers.
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/joined-events"
                className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-blue-700 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-950/40"
              >
                View Joined Events
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Bottom Travel Tip */}
          <div className="mt-8 flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center dark:border-gray-800 dark:bg-gray-900">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
              <Sparkles size={23} />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-gray-900 dark:text-white">
                Travel Tip
              </h3>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Plan ahead, explore new destinations, and connect with
                people who share your passion for travel.
              </p>
            </div>

            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:text-teal-900 dark:text-teal-400"
            >
              Discover More <ArrowRight size={16} />
            </Link>
          </div>

        </section>
      </div>
    </main>
  );
}