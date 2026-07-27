"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPaperById, getPaperReferences, getPaperCitedBy, getPaperFigures, getPaperDownloadInfo, getPaperDownloadUrl, ApiError } from "@/lib/api";
import { SearchResult, PaperFigure } from "@/types/paper";
import { useAuth } from "@/contexts/AuthContext";
import { useSavedPapers } from "@/contexts/SavedPapersContext";
import ResultCard from "@/components/ResultCard";
import Navbar from "@/components/Navbar";

type TabId = "references" | "cited-by" | "figures";

export default function PaperDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [paper, setPaper] = useState<SearchResult | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);

    const { user } = useAuth();
    const { isSaved, toggleSave } = useSavedPapers();

    const [activeTab, setActiveTab] = useState<TabId>("references");

    const [referencePapers, setReferencePapers] = useState<SearchResult[]>([]);
    const [citedByPapers, setCitedByPapers] = useState<SearchResult[]>([]);
    const [citationsLoading, setCitationsLoading] = useState(true);

    const [figures, setFigures] = useState<PaperFigure[]>([]);
    const [hasOaPdf, setHasOaPdf] = useState(true);
    const [figuresExtractionFailed, setFiguresExtractionFailed] = useState(false);
    const [figuresLoading, setFiguresLoading] = useState(false);
    const [figuresLoaded, setFiguresLoaded] = useState(false);

    const [downloadAvailable, setDownloadAvailable] = useState(false);

    useEffect(() => {
        let isCancelled = false;

        async function loadPaper() {
            setIsLoading(true);
            setError(null);
            setNotFound(false);

            try {
                const result = await getPaperById(id);
                if (!isCancelled) {
                    setPaper(result);
                }
            } catch (e) {
                if (!isCancelled) {
                    if (e instanceof ApiError && e.status === 404) {
                        setNotFound(true);
                    } else {
                        setError(
                            e instanceof ApiError
                                ? e.message
                                : "Something went wrong loading this paper."
                        );
                    }
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadPaper();
        getPaperDownloadInfo(id).then((res) => setDownloadAvailable(res.available));

        return () => {
            isCancelled = true;
        };
    }, [id]);

    useEffect(() => {
        let isCancelled = false;

        async function loadCitations() {
            setCitationsLoading(true);
            const [refs, citedBy] = await Promise.all([
                getPaperReferences(id),
                getPaperCitedBy(id),
            ]);
            if (!isCancelled) {
                setReferencePapers(refs);
                setCitedByPapers(citedBy);
                setCitationsLoading(false);
            }
        }

        loadCitations();

        return () => {
            isCancelled = true;
        };
    }, [id]);

    useEffect(() => {
        if (activeTab !== "figures" || figuresLoaded) return;

        let isCancelled = false;

        async function loadFigures() {
            setFiguresLoading(true);

            const res = await getPaperFigures(id);
            if (isCancelled) return;
            setFigures(res.figures);
            setHasOaPdf(res.has_oa_pdf);
            setFiguresExtractionFailed(res.extraction_failed ?? false);
            setFiguresLoading(false);
            setFiguresLoaded(true);
        }

        loadFigures();

        return () => {
            isCancelled = true;
        };
    }, [activeTab, figuresLoaded, id]);

    const tabs: { id: TabId; label: string; count: number | null }[] = [
        { id: "references", label: "References", count: referencePapers.length },
        { id: "cited-by", label: "Cited By", count: citedByPapers.length },
        { id: "figures", label: "Figures", count: figuresLoaded ? figures.length : null },
    ];

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-900">
            <div className="mx-auto max-w-3xl">
                <button
                    onClick={() => {
                        if (window.history.length > 1) {
                            router.back();
                        } else {
                            router.push("/");
                        }
                    }}
                    className="mb-6 inline-block text-sm text-blue-600 hover:underline"
                >
                    ← Back to Search
                </button>

                {isLoading && <p className="text-slate-500 dark:text-slate-400">Loading...</p>}

                {notFound && (
                    <p className="rounded-md bg-amber-50 px-4 py-3 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        This paper couldn&apos;t be found. It may have been removed, or the link may be incorrect.
                    </p>
                )}

                {error && (
                    <p className="rounded-ms bg-red-50 px-4 py-3 text-red-700 dark:bg-red-950 dark:text-red-300">
                        {error}
                    </p>
                )}

                {!isLoading && !notFound && !error && paper && (
                    <>
                        <article className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="flex items-start justify-between gap-4">
                                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                    {paper.title}
                                </h1>
                                <button
                                    onClick={() => {
                                        if (!user) {
                                            router.push("/login");
                                            return;
                                        }
                                        toggleSave(paper.id);
                                    }}
                                    aria-label={isSaved(paper.id) ? "Unsave paper" : "Save paper"}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-blue-400"
                                >
                                    {isSaved(paper.id) ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-blue-600">
                                            <path d="M6 3a2 2 0 0 0-2 2v16l8-5 8 5V5a2 2 0 0 0-2-2H6Z" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 3a2 2 0 0 0-2 2v16l8-5 8 5V5a2 2 0 0 0-2-2H6Z" />
                                        </svg>
                                    )}
                                </button>
                            </div>

                            <p className="mt-2 text-slate-600 dark:text-slate-300">
                                {paper.authors.map((a) => a.display_name).join(", ")}
                            </p>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {paper.year ? `${paper.year}` : ""}
                                {paper.venue_name ? ` . ${paper.venue_name}` : ""}
                                {` . ${paper.citation_count ?? 0} citations`}
                            </p>

                            {paper.doi && (
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    DOI:{" "}
                                    <a
                                        href={`https://doi.org/${paper.doi}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:underline dark:text-blue-400"
                                    >
                                        {paper.doi}
                                    </a>
                                </p>
                            )}

                            {downloadAvailable && (
                                <a
                                    href={getPaperDownloadUrl(paper.id)}
                                    className="mt-4 inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                                        <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    Download PDF
                                </a>
                            )}

                            {paper.abstract ? (
                                <p className="mt-6 leading-relaxed text-slate-600 dark:text-slate-300">
                                    {paper.abstract}
                                </p>
                            ) : (
                                <p className="mt-6 italic text-slate-400 dark:text-slate-500">
                                    No abstract available for this paper.
                                </p>
                            )}
                        </article>

                        <div className="mt-8 rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="flex border-b border-slate-200 dark:border-slate-700">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex-1 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                                            activeTab === tab.id
                                                ? "border-blue-600 text-blue-700 dark:text-blue-400"
                                                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                        }`}
                                    >
                                        {tab.label}
                                        {tab.count !== null ? ` (${tab.count})` : ""}
                                    </button>
                                ))}
                            </div>

                            <div className="p-6">
                                {activeTab === "references" && (
                                    <>
                                        {citationsLoading && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">Loading...</p>
                                        )}
                                        {!citationsLoading && referencePapers.length === 0 && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                No references found in our database for this paper.
                                            </p>
                                        )}
                                        {!citationsLoading && referencePapers.length > 0 && (
                                            <ul className="space-y-3">
                                                {referencePapers.map((p) => (
                                                    <ResultCard key={p.id} paper={p} />
                                                ))}
                                            </ul>
                                        )}
                                    </>
                                )}

                                {activeTab === "cited-by" && (
                                    <>
                                        {citationsLoading && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">Loading...</p>
                                        )}
                                        {!citationsLoading && citedByPapers.length === 0 && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                No papers in our database cite this paper.
                                            </p>
                                        )}
                                        {!citationsLoading && citedByPapers.length > 0 && (
                                            <ul className="space-y-3">
                                                {citedByPapers.map((p) => (
                                                    <ResultCard key={p.id} paper={p} />
                                                ))}
                                            </ul>
                                        )}
                                    </>
                                )}

                                {activeTab === "figures" && (
                                    <>
                                        {figuresLoading && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Extracting figures from the paper&apos;s PDF — this can take a moment...
                                            </p>
                                        )}
                                        {!figuresLoading && figuresLoaded && !hasOaPdf && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                No open-access PDF is available for this paper, so figures can&apos;t be extracted.
                                            </p>
                                        )}
                                        {!figuresLoading && figuresLoaded && hasOaPdf && figuresExtractionFailed && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                We found an open-access copy of this paper, but couldn&apos;t extract figures from it.
                                            </p>
                                        )}
                                        {!figuresLoading && figuresLoaded && hasOaPdf && !figuresExtractionFailed && figures.length === 0 && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                No figures were found in this paper&apos;s PDF.
                                            </p>
                                        )}
                                        {!figuresLoading && figures.length > 0 && (
                                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                                {figures.map((fig, i) => (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        key={i}
                                                        src={fig.data_url}
                                                        alt={`Figure from page ${fig.page}`}
                                                        className="w-full rounded-md border border-slate-200 dark:border-slate-700"
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
            </main>
        </>
    );
}