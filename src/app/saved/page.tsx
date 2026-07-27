"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getSavedPapers, ApiError } from "@/lib/api";
import { SearchResult } from "@/types/paper";
import ResultCard from "@/components/ResultCard";
import Navbar from "@/components/Navbar";
import Pagination from "@/components/Pagination";

export default function SavedPapersPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [results, setResults] = useState<SearchResult[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;

    let isCancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await getSavedPapers(page);
        if (!isCancelled) {
          setResults(response.results);
          setTotalResults(response.total_results);
          setTotalPages(response.total_pages);
        }
      } catch (e) {
        if (!isCancelled) {
          setError(
            e instanceof ApiError ? e.message : "Something went wrong. Please try again."
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      isCancelled = true;
    };
  }, [user, page]);

  if (authLoading || !user) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-slate-50 px-4 py-16 dark:bg-slate-900">
          <p className="text-center text-slate-500">Loading...</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-900">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-6 text-xl font-bold text-slate-900 dark:text-slate-100">
            My Saved Papers
          </h1>

          {isLoading && <p className="text-slate-500">Loading...</p>}

          {error && (
            <p className="rounded-md bg-red-50 px-4 py-3 text-red-700">{error}</p>
          )}

          {!isLoading && !error && results.length === 0 && (
            <p className="text-slate-500">You haven&apos;t saved any papers yet.</p>
          )}

          {!isLoading && results.length > 0 && (
            <p className="mb-4 text-sm text-slate-500">
              {totalResults} paper{totalResults !== 1 ? "s" : ""} saved
            </p>
          )}

          <ul className="space-y-4">
            {results.map((paper) => (
              <ResultCard key={paper.id} paper={paper} />
            ))}
          </ul>

          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </main>
    </>
  );
}