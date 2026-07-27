"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MouseEvent } from "react";
import { SearchResult } from "@/types/paper";
import { useAuth } from "@/contexts/AuthContext";
import { useSavedPapers } from "@/contexts/SavedPapersContext";

interface ResultCardProps {
    paper: SearchResult;
}

export default function ResultCard({ paper }: ResultCardProps) {
    const router = useRouter();
    const { user } = useAuth();
    const { isSaved, toggleSave } = useSavedPapers();
    const saved = isSaved(paper.id);

    function handleSaveClick(e: MouseEvent) {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
            router.push("/login");
            return;
        }
        toggleSave(paper.id);
    }

    return (
        <li className="relative rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:hover:border-blue-600">
            <button
                onClick={handleSaveClick}
                aria-label={saved ? "Unsave paper" : "Save paper"}
                className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-blue-400"
            >
                {saved ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-blue-600 dark:text-blue-400">
                        <path d="M6 3a2 2 0 0 0-2 2v16l8-5 8 5V5a2 2 0 0 0-2-2H6Z" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 3a2 2 0 0 0-2 2v16l8-5 8 5V5a2 2 0 0 0-2-2H6Z" />
                    </svg>
                )}
            </button>

            <Link href={`/papers/${paper.id}`} className="block pr-8">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {paper.title}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {paper.authors.map((a) => a.display_name).join(", ")}
                {paper.year ? ` . ${paper.year}` : ""}
                {paper.venue_name ? ` . ${paper.venue_name}` : ""}
            </p>
            {paper.abstract && (
                <p className="mt-2 line-clamp-3 text-sm text-slate-700 dark:text-slate-300">
                    {paper.abstract}
                </p>
            )}
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                {paper.citation_count ?? 0} citations
            </p>
            </Link>
        </li>
    );
}