"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { resetPassword, ApiError } from "@/lib/api";
import Navbar from "@/components/Navbar";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

function ResetPasswordFallback() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <p className="text-center text-slate-500">Loading...</p>
      </main>
    </>
  );
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!token) {
      setStatus("error");
      setErrorMessage("This reset link is missing its token.");
      return;
    }

    if (password.length < 8) {
      setStatus("error");
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setStatus("error");
      setErrorMessage("Passwords don't match.");
      return;
    }

    setStatus("submitting");
    try {
      await resetPassword(token, password);
      setStatus("success");
    } catch (e) {
      setStatus("error");
      setErrorMessage(
        e instanceof ApiError ? e.message : "Something went wrong resetting your password."
      );
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen justify-center bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <div className="h-fit w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          {status === "success" ? (
            <div className="text-center">
              <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                Password reset
              </h1>
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
                Your password has been updated. You can now log in with your new password.
              </p>
              <button
                onClick={() => router.push("/login")}
                className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Go to login
              </button>
            </div>
          ) : !token ? (
            <div className="text-center">
              <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                Invalid link
              </h1>
              <p className="mb-4 text-sm text-red-600">
                This reset link is missing its token.
              </p>
              <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                Request a new link
              </Link>
            </div>
          ) : (
            <>
              <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                Choose a new password
              </h1>
              <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
                Enter a new password for your account.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    New password
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Confirm new password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  />
                </div>
                {status === "error" && errorMessage && (
                  <p className="text-sm text-red-600">{errorMessage}</p>
                )}
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full rounded-md bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {status === "submitting" ? "Resetting..." : "Reset password"}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </>
  );
}