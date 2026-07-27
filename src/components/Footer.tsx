import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-lg font-bold text-slate-900 dark:text-slate-100">
              ScholarSearch
            </Link>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Search and explore academic papers across every field.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-slate-500 hover:text-blue-600 dark:text-slate-400">
                  Search
                </Link>
              </li>
              <li>
                <Link href="/saved" className="text-slate-500 hover:text-blue-600 dark:text-slate-400">
                  Saved papers
                </Link>
              </li>
              <li>
                <Link href="/search?sort_by=citations" className="text-slate-500 hover:text-blue-600 dark:text-slate-400">
                  Most cited
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-slate-500 hover:text-blue-600 dark:text-slate-400">
                  About
                </Link>
              </li>
              <li>
                {/* FastAPI auto-generates interactive docs at /docs -- this points at the real backend, no separate docs site needed */}
                <a
                  href={`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"}/docs`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-blue-600 dark:text-slate-400"
                >
                  API docs
                </a>
              </li>
              <li>
                {/* TODO: point this at the real public repo URL once one exists */}
                <a
                  href="#"
                  className="text-slate-500 hover:text-blue-600 dark:text-slate-400"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Data
            </h3>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Paper data provided by{" "}
              <a
                href="https://openalex.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                OpenAlex
              </a>
              , an open catalog of the global research system.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-400 dark:border-slate-800 sm:flex-row">
          <p>© {year} ScholarSearch. Not affiliated with OpenAlex.</p>
          <div className="flex gap-4">
            <a href="/terms" className="hover:text-blue-600">Terms</a>
            <a href="/privacy" className="hover:text-blue-600">Privacy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}