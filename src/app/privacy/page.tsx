import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Privacy Policy | ScholarSearch",
};

const CONTACT_EMAIL = "contact@scholarsearch.in";

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-16 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            Privacy Policy
          </h1>
          <p className="mb-6 text-xs text-slate-400 dark:text-slate-500">
            Last updated: {new Date().toLocaleDateString(undefined, { year: "numeric", month: "long" })}
          </p>

          <div className="space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                What we collect
              </h2>
              <p>
                If you create an account, we store your email address and a bcrypt-hashed version
                of your password — your plain-text password is never stored or visible to us. We
                also store the list of papers you save. Standard server logs (IP address,
                timestamps, requested paths) are kept briefly for operating and securing the
                service.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                What we don&apos;t do
              </h2>
              <p>
                We don&apos;t run ads, use third-party analytics or advertising trackers, or sell or
                share your personal data with third parties.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">Cookies</h2>
              <p>
                We set one HTTP-only session cookie so you can stay signed in. A theme preference
                (light/dark) is stored in your browser&apos;s local storage, not as a cookie, and
                never leaves your device.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                Paper and citation data
              </h2>
              <p>
                Academic paper metadata (titles, abstracts, authors, citations) describes published
                research, not you, and comes from OpenAlex, Semantic Scholar, and an arXiv metadata
                snapshot. See the{" "}
                <a href="/about" className="text-blue-600 hover:underline dark:text-blue-400">
                  About
                </a>{" "}
                page for details.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">Your data</h2>
              <p>
                You can export your account info and saved papers at any time from Settings →
                Data &amp; Privacy. In-app account deletion is coming soon; until then, email{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-600 hover:underline dark:text-blue-400">
                  {CONTACT_EMAIL}
                </a>{" "}
                to request deletion of your account and data.
              </p>
            </section>

            <section>
              <h2 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                About this policy
              </h2>
              <p>
                ScholarSearch is an independently run personal project, not a registered company.
                This policy may change as the project evolves; check back here for updates.
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
