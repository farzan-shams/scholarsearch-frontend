import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Terms of Service | ScholarSearch",
};

const CONTACT_EMAIL = "contact@scholarsearch.in";

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            Terms of Service
          </h1>
          <p className="mb-6 text-xs text-slate-400 dark:text-slate-500">
            Last updated: {new Date().toLocaleDateString(undefined, { year: "numeric", month: "long" })}
          </p>

          <div className="space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                What this is
              </h2>
              <p>
                ScholarSearch is an independently run personal project, not a registered company.
                It&apos;s provided &quot;as is,&quot; without warranties of any kind, and may change,
                have downtime, or be discontinued at any time without notice.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                Your account
              </h2>
              <p>
                You&apos;re responsible for keeping your password secure and for activity under your
                account. Provide accurate information at signup. Accounts used for abuse,
                automated scraping outside reasonable use, or attempts to bypass authentication or
                rate limits may be suspended or removed.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                Acceptable use
              </h2>
              <p>
                Use the service lawfully and don&apos;t attempt to disrupt it, extract data at a scale
                that degrades it for other users, or use it to violate the rights of others.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                Paper data and downloads
              </h2>
              <p>
                Paper metadata and any linked PDFs come from third-party sources (OpenAlex,
                Semantic Scholar, arXiv, and open-access repositories) and remain subject to those
                sources&apos; own licenses and copyright. ScholarSearch doesn&apos;t claim ownership of
                this content.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                Limitation of liability
              </h2>
              <p>
                To the fullest extent permitted by law, ScholarSearch and its operator aren&apos;t
                liable for any damages arising from your use of, or inability to use, the service.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">Contact</h2>
              <p>
                Questions about these terms:{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-600 hover:underline dark:text-blue-400">
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
