"use client";

import { useState } from "react";
import Link from "next/link";
import { forgotPassword } from "@/lib/api";
import Navbar from "@/components/Navbar";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    try {
      await forgotPassword(email);
    } catch {

    } finally {
      setStatus("sent");
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen justify-center bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <div className="h-fit w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          {status === "sent" ? (
            <div className="text-center">
              <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                Check your email
              </h1>
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
                If an account exists for {email}, we&apos;ve sent a link to reset your password.
              </p>
              <Link href="/login" className="text-sm text-blue-600 hover:underline">
                Back to login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                Reset your password
              </h1>
              <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
                Enter your email and we&apos;ll send you a link to reset your password.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {status === "submitting" ? "Sending..." : "Send reset link"}
                </button>
              </form>
              <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
                <Link href="/login" className="text-blue-600 hover:underline">
                  Back to login
                </Link>
              </p>
            </>
          )}
        </div>
      </main>
    </>
  );
}