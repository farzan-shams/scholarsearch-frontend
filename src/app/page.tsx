"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import SuggestionsDropdown from "@/components/SuggestionsDropdown";
import { getSuggestions } from "@/lib/api";
import { Suggestion } from "@/types/paper";

export default function LandingPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const justSelectedRef = useRef(false);

  useEffect(() => {
    if (justSelectedRef.current) {
      justSelectedRef.current = false;
      return;
    }

    function clearSuggestions() {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    if (query.trim() === "") {
      clearSuggestions();
      return;
    }

    let isCancelled = false;
    const timer = setTimeout(async () => {
      const results = await getSuggestions(query);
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
  }, [query]);

  function navigateToSearch(text: string) {
    const trimmed = text.trim();
    if (trimmed === "") return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    navigateToSearch(query);
  }

  function handleSelectSuggestion(title: string) {
    justSelectedRef.current = true;
    setQuery(title);
    setShowSuggestions(false);
    setHighlightedIndex(-1);
    navigateToSearch(title);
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

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col items-center justify-start pt-32 bg-slate-50 px-4 dark:bg-slate-900">
        <h1 className="mb-8 text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          ScholarSearch
        </h1>

        <form onSubmit={handleSubmit} className="relative w-full max-w-xl">
          <input
            type="text"
            value={
              highlightedIndex >= 0 && suggestions[highlightedIndex]
              ? suggestions[highlightedIndex].title
              : query
            }
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlightedIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            onBlur={() => setShowSuggestions(false)}
            placeholder="Search by title, author, or institution, e.g. 'Stanford' or 'quantum computing'"
            autoFocus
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
            className={`w-full border border-slate-300 bg-white px-6 py-4 text-lg text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 ${
              showSuggestions
                ? "rounded-t-xl rounded-b-none border-b-0"
                : "rounded-xl"
            }`}
          />

          {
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
          }

          {showSuggestions && (
            <SuggestionsDropdown
              suggestions={suggestions}
              highlightedIndex={highlightedIndex}
              onSelect={handleSelectSuggestion}
              onHighlight={setHighlightedIndex}
            />
          )}
        </form>

        <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
          Search 1,000,000+ academic papers by title, author, or institution.
        </p>
      </main>
    </>
  );
}