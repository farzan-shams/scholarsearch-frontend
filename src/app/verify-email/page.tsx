"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyEmail, ApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailFallback />}>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailFallback() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <p className="text-center text-slate-500">Loading...</p>
      </main>
    </>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { refreshUser } = useAuth();

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(
    token ? null : "No verification token was provided."
  );

  useEffect(() => {
    if (!token) return;

    let isCancelled = false;

    verifyEmail(token)
      .then(async () => {
        await refreshUser();
        if (!isCancelled) setStatus("success");
      })
      .catch((e) => {
        if (!isCancelled) {
          setStatus("error");
          setErrorMessage(
            e instanceof ApiError ? e.message : "Something went wrong verifying your email."
          );
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [token]);

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen justify-center bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <div className="h-fit w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
          {status === "loading" && (
            <p className="text-slate-500">Verifying your email...</p>
          )}

          {status === "success" && (
            <>
              <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                Email verified
              </h1>
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
                Your email has been verified successfully.
              </p>
              <Link href="/" className="text-sm text-blue-600 hover:underline">
                Back to search
              </Link>
            </>
          )}

          {status === "error" && (
            <>
              <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                Verification failed
              </h1>
              <p className="mb-4 text-sm text-red-600">{errorMessage}</p>
              <Link href="/settings" className="text-sm text-blue-600 hover:underline">
                Go to settings
              </Link>
            </>
          )}
        </div>
      </main>
    </>
  );
}