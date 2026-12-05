"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
} from "lucide-react";

type AuthMode = "login" | "register";

function GoogleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.7 7.18l7.72 5.99c4.5-4.16 7.02-10.29 7.02-17.64Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.96-5.81l-7.72-5.99c-2.14 1.44-4.89 2.3-8.24 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Preserve the page the user wanted to visit
  function getRedirectPath() {
    const callbackURL = new URLSearchParams(
      window.location.search
    ).get("callbackURL");

    if (
      callbackURL?.startsWith("/") &&
      !callbackURL.startsWith("//")
    ) {
      return callbackURL;
    }

    return "/dashboard";
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  // Email Login and Registration
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        if (
          !/[A-Z]/.test(formData.password) ||
          !/[a-z]/.test(formData.password) ||
          formData.password.length < 6
        ) {
          throw new Error(
            "Password must contain uppercase, lowercase, and at least 6 characters."
          );
        }

        const result = await authClient.signUp.email({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });

        if (result.error) {
          throw new Error(
            result.error.message || "Registration failed."
          );
        }
      } else {
        const result = await authClient.signIn.email({
          email: formData.email,
          password: formData.password,
        });

        if (result.error) {
          throw new Error(
            result.error.message || "Login failed."
          );
        }
      }

      router.replace(getRedirectPath());
      router.refresh();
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

  // Google Authentication
  async function handleGoogleLogin() {
    setError("");
    setGoogleLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: new URL(
          getRedirectPath(),
          window.location.origin
        ).toString(),
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Google login failed."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google login failed. Please try again."
      );

      setGoogleLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto grid min-h-162.5 max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        {/* Nature Background */}
        <section className="relative hidden min-h-162.5 md:block">
          <Image
            src="/images/travel-nature.jpg"
            alt="Beautiful mountain and lake landscape"
            fill
            priority
            sizes="(max-width: 768px) 0px, 50vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-900/20 to-slate-900/20" />

          <div className="absolute inset-0 flex flex-col justify-between p-10 text-white">
            <Link href="/" className="text-2xl font-extrabold">
              ✈ TravelEvents
            </Link>

            <div>
              <h1 className="max-w-md text-4xl font-extrabold leading-tight">
                Join a Global Community of Travelers
              </h1>

              <div className="mt-8 space-y-4 text-sm">
                <p>✓ Discover amazing travel events</p>
                <p>✓ Meet like-minded travel buddies</p>
                <p>✓ Plan and travel together</p>
              </div>
            </div>

            <p className="text-sm text-white/80">
              Discover the world. Share the journey.
            </p>
          </div>
        </section>

        {/* Authentication Form */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-10 block text-center text-2xl font-extrabold text-slate-900 md:hidden"
            >
              ✈ TravelEvents
            </Link>

            {/* Login / Register Tabs */}
            <div className="mb-8 grid grid-cols-2 border-b border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`border-b-2 pb-3 text-sm font-bold transition ${
                  mode === "login"
                    ? "border-teal-700 text-teal-700"
                    : "border-transparent text-slate-400"
                }`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`border-b-2 pb-3 text-sm font-bold transition ${
                  mode === "register"
                    ? "border-teal-700 text-teal-700"
                    : "border-transparent text-slate-400"
                }`}
              >
                Register
              </button>
            </div>

            {/* Heading */}
            <div className="mb-7 text-center">
              <h2 className="text-3xl font-extrabold text-slate-900">
                {mode === "login"
                  ? "Welcome Back!"
                  : "Create Your Account"}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {mode === "login"
                  ? "Login to continue your travel journey."
                  : "Join our community and explore the world."}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Email and Password Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === "register" && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Name
                  </label>

                  <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-teal-600">
                    <User size={18} className="text-slate-400" />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      required
                      className="w-full px-3 py-3 text-sm outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-teal-600">
                  <Mail size={18} className="text-slate-400" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="w-full px-3 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-teal-600">
                  <Lock size={18} className="text-slate-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="w-full px-3 py-3 text-sm outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {mode === "register" && (
                  <p className="mt-2 text-xs text-slate-500">
                    At least 6 characters, including uppercase and lowercase letters.
                  </p>
                )}
              </div>

              {mode === "login" && (
                <div className="text-right">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-teal-700 hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Login"
                    : "Create Account"}

                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />

              <span className="text-xs text-slate-400">
                OR CONTINUE WITH
              </span>

              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <GoogleIcon />

              {googleLoading
                ? "Connecting..."
                : "Continue with Google"}
            </button>

            {/* Switch Mode */}
            <p className="mt-8 text-center text-sm text-slate-500">
              {mode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}{" "}

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError("");
                }}
                className="font-bold text-teal-700 hover:underline"
              >
                {mode === "login" ? "Register" : "Login"}
              </button>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
