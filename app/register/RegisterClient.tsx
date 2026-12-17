"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";

export default function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", password: "", confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Registration failed.");
      } else {
        router.push(redirect);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2]">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <h1 className="font-serif text-3xl text-stone-800">Create account</h1>
            <p className="mt-2 text-sm text-stone-500">Join Little Keepsakes to track your orders</p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="firstName">
                    First name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    required
                    autoComplete="given-name"
                    value={form.firstName}
                    onChange={set("firstName")}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-stone-800 placeholder-stone-400 focus:border-rose-400 focus:bg-white focus:outline-none"
                    placeholder="Jane"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="lastName">
                    Last name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    required
                    autoComplete="family-name"
                    value={form.lastName}
                    onChange={set("lastName")}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-stone-800 placeholder-stone-400 focus:border-rose-400 focus:bg-white focus:outline-none"
                    placeholder="Smith"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="email">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={set("email")}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-stone-800 placeholder-stone-400 focus:border-rose-400 focus:bg-white focus:outline-none"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.password}
                  onChange={set("password")}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-stone-800 placeholder-stone-400 focus:border-rose-400 focus:bg-white focus:outline-none"
                  placeholder="Min. 8 characters"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="confirm">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={set("confirm")}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-stone-800 placeholder-stone-400 focus:border-rose-400 focus:bg-white focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full rounded-full bg-stone-800 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
              >
                {loading ? "Creating account…" : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">
              Already have an account?{" "}
              <Link href={`/login${redirect !== "/" ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-medium text-rose-500 hover:text-rose-600">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
