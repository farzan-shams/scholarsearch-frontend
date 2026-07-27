"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { searchPapers, getSearchFacets, getSuggestions, ApiError } from "@/lib/api";
import { SearchResult, SearchFacets, Suggestion } from "@/types/paper";
import Sidebar from "@/components/Sidebar";
import ResultCard from "@/components/ResultCard";
import Navbar from "@/components/Navbar";
import Pagination from "@/components/Pagination";
import SuggestionsDropdown from "@/components/SuggestionsDropdown";


export default function SearchResultsPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchResultsContent />
    </Suspense>
  );
}

function SearchPageFallback() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-slate-500">Loading...</p>
      </div>
    </main>
  );
}

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") ?? "";
  const urlYearMin = searchParams.get("year_min") ?? "";
  const urlYearMax = searchParams.get("year_max") ?? "";
  const urlSortBy =
    (searchParams.get("sort_by") as "relevance" | "citations" | "recency") || "relevance";

  const urlMinCitations = searchParams.get("min_citations") ?? "";

  const urlPage = Number(searchParams.get("page") ?? "1");

  const [rawInput, setRawInput] = useState(urlQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(urlQuery);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facets, setFacets] = useState<SearchFacets | null>(null);
  const [facetsLoading, setFacetsLoading] = useState(false);

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const suggestionsJustSelectedRef = useRef(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useEffect(() => {
    if (urlQuery.trim() === "") {
      router.replace("/");
    }
  }, [urlQuery, router]);


  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(rawInput);
    }, 400);
    return () => clearTimeout(timer);
  }, [rawInput, isSearchFocused]);

  useEffect(() => {
    if (suggestionsJustSelectedRef.current) {
      suggestionsJustSelectedRef.current = false;
      return;
    }

    function clearSuggestions() {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    if (!isSearchFocused || rawInput.trim() === "") {
      clearSuggestions();
      return;
    }

    let isCancelled = false;
    const timer = setTimeout(async () => {
      const results = await getSuggestions(rawInput);
      if (!isCancelled) {
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
        setHighlightedIndex(-1);
      }
    }, 150);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [rawInput]);

  useEffect(() => {
    if (debouncedQuery === urlQuery) return; 
    if (debouncedQuery.trim() === "") return; 

    const params = new URLSearchParams(searchParams.toString());
    params.set("q", debouncedQuery);
    params.delete("page");
    router.push(`/search?${params.toString()}`);
  }, [debouncedQuery]);


  useEffect(() => {
    if (urlQuery.trim() === "") {
      return;
    }

    let isCancelled = false;

    async function runSearch() {
      setIsLoading(true);
      setError(null);
      setFacetsLoading(true);

      getSearchFacets({
        q: urlQuery,
        year_min: urlYearMin ? Number(urlYearMin) : undefined,
        year_max: urlYearMax ? Number(urlYearMax) : undefined,
        min_citations: urlMinCitations ? Number(urlMinCitations) : undefined,
      }).then((f) => {
        if (!isCancelled) {
          setFacets(f);
          setFacetsLoading(false);
        }
      });

      try {
        const response = await searchPapers({
          q: urlQuery,
          year_min: urlYearMin ? Number(urlYearMin) : undefined,
          year_max: urlYearMax ? Number(urlYearMax) : undefined,
          min_citations: urlMinCitations ? Number(urlMinCitations) : undefined,
          sort_by: urlSortBy,
          limit: 20,
          page: urlPage,
        });
        if (!isCancelled) {
          setResults(response.results);
          setTotalResults(response.total_results);
          setTotalPages(response.total_pages);
        }
      } catch (e) {
        if (!isCancelled) {
          setError(
            e instanceof ApiError
              ? e.message
              : "Something went wrong. Please try again.",
          );
          setResults([]);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    runSearch();

    return () => {
      isCancelled = true;
    };
  }, [urlQuery, urlYearMin, urlYearMax, urlSortBy, urlMinCitations, urlPage]);

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/search?${params.toString()}`);
  }

  function submitQuery(text: string) {
    const trimmed = text.trim();
    if (trimmed === "") return;

    setShowSuggestions(false);
    setHighlightedIndex(-1);

    const params = new URLSearchParams(searchParams.toString());
    params.set("q", trimmed);
    params.delete("page");
    router.push(`/search?${params.toString()}`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitQuery(rawInput);
  }

  function handleSelectSuggestion(title: string) {
    suggestionsJustSelectedRef.current = true;
    setRawInput(title);
    submitQuery(title);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      handleSelectSuggestion(suggestions[highlightedIndex].title);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    }
  }

  function clearFilters() {
    const params = new URLSearchParams();
    params.set("q", urlQuery);
    router.push(`/search?${params.toString()}`);
  }

  function handlePageChange(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (page === 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }
    router.push(`/search?${params.toString()}`);
  }

  const hasActiveFilters =
    urlYearMin || urlYearMax || urlMinCitations || urlSortBy !== "relevance";

  const rangeStart = (urlPage - 1) * 20 + 1;
  const rangeEnd = Math.min(urlPage * 20, totalResults);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-4 dark:bg-slate-900">
        <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1fr_300px] lg:gap-8 lg:items-start">
          <div className="mx-auto max-w-3xl">
          <div className="max-w-3xl">
          <form onSubmit={handleSubmit} className="relative">
            <input
              type="text"
              value={
                highlightedIndex >= 0 && suggestions[highlightedIndex]
                  ? suggestions[highlightedIndex].title
                  : rawInput
              }
              onChange={(e) => {
                setRawInput(e.target.value);
                setHighlightedIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                setIsSearchFocused(true);
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              onBlur={() => {
                setIsSearchFocused(false);
                setShowSuggestions(false);
              }}
              placeholder="Search for papers, e.g. 'quantum computing'"
              autoComplete="off"
              role="combobox"
              aria-expanded={showSuggestions}
              aria-autocomplete="list"
              aria-controls="search-suggestions-listbox"
              aria-activedescendant={
                highlightedIndex >= 0 && suggestions[highlightedIndex]
                  ? `search-suggestion-${suggestions[highlightedIndex].id}`
                  : undefined
              }
              className={`w-full border border-slate-300 bg-white px-4 py-3 pr-14 text-lg text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 ${
                showSuggestions ? "rounded-t-lg rounded-b-none border-b-0" : "rounded-lg"
              }`}
            />

            <button
              type="submit"
              aria-label="Search"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>

            {showSuggestions && (
              <SuggestionsDropdown
                suggestions={suggestions}
                highlightedIndex={highlightedIndex}
                onSelect={handleSelectSuggestion}
                onHighlight={setHighlightedIndex}
              />
            )}
          </form>
          </div>

          <div className="mt-4 flex flex-wrap items-end gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                From year
              </label>
              <input
                type="number"
                value={urlYearMin}
                onChange={(e) => updateFilter("year_min", e.target.value)}
                placeholder="e.g. 2015"
                className="w-28 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                To year
              </label>
              <input
                type="number"
                value={urlYearMax}
                onChange={(e) => updateFilter("year_max", e.target.value)}
                placeholder="e.g. 2024"
                className="w-28 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Min citations
              </label>
              <input
                type="number"
                min="0"
                value={urlMinCitations}
                onChange={(e) => updateFilter("min_citations", e.target.value)}
                placeholder="e.g. 50"
                className="w-28 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Sort by
              </label>
              <select
                value={urlSortBy}
                onChange={(e) => updateFilter("sort_by", e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="relevance">Relevance</option>
                <option value="citations">Most cited</option>
                <option value="recency">Most recent</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="rounded-md px-3 py-2 text-sm text-slate-500 hover:text-slate-700 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="mt-6">
            {isLoading && <p className="text-slate-500">Searching...</p>}

            {error && (
              <p className="rounded-md bg-red-50 px-4 py-3 text-red-700">
                {error}
              </p>
            )}

            {!isLoading &&
              !error &&
              results.length === 0 &&
              urlQuery.trim() !== "" && (
                <p className="text-slate-500 dark:text-slate-400">
                  No results found for &quot;{urlQuery}&quot;.
                </p>
              )}

            {!isLoading && results.length > 0 && (
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
                {totalResults > 20 ? `Showing ${rangeStart}-${rangeEnd} of ${totalResults} results` : `${totalResults} results${totalResults !== 1 ? "s" : ""}`}
              </p>
            )}

            <ul className="space-y-4">
              {results.map((paper) => (
                <ResultCard key={paper.id} paper={paper} />
              ))}
            </ul>

            <Pagination
              currentPage={urlPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
          </div>

          <aside className="hidden lg:block">
            <Sidebar facets={facets} isLoading={facetsLoading}/>
          </aside>
        </div>
      </main>
    </>
  );
}