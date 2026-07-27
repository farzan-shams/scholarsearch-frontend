import Navbar from "@/components/Navbar";

export const metadata = {
  title: "About | ScholarSearch",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-slate-100">
            About ScholarSearch
          </h1>

          <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              ScholarSearch is a personal project: a full-text search engine over more than a
              million open-access academic papers, with citation-graph browsing, figure
              extraction, and saved-paper collections for signed-in users.
            </p>
            <p>
              Paper metadata is sourced from{" "}
              <a
                href="https://openalex.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                OpenAlex
              </a>
              ,{" "}
              <a
                href="https://www.semanticscholar.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                Semantic Scholar
              </a>
              , and an arXiv metadata snapshot. ScholarSearch is an independent project and isn&apos;t
              affiliated with, endorsed by, or sponsored by any of these organizations.
            </p>
            <p>
              The backend is built with FastAPI, PostgreSQL full-text search, and SQLAlchemy; the
              frontend is Next.js and Tailwind CSS. It&apos;s a work in progress, built and maintained
              by one person, and some features are still marked &quot;coming soon&quot; for exactly that
              reason.
            </p>
            <p>
              Questions, bug reports, or feedback are welcome — see the contact details on the{" "}
              <a href="/privacy" className="text-blue-600 hover:underline dark:text-blue-400">
                Privacy
              </a>{" "}
              page.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
