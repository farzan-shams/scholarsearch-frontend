"use client";

import { useEffect, useState, ReactElement } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { resendVerification, changePassword, getSavedPapers, ApiError } from "@/lib/api";
import { SearchResult } from "@/types/paper";
import Navbar from "@/components/Navbar";

type TabId = "account" | "security" | "saved" | "data";

const TABS: { id: TabId; label: string; icon: ReactElement }[] = [
  {
    id: "account",
    label: "Account",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.5-7 8-7s8 3 8 7" />
      </svg>
    ),
  },
  {
    id: "security",
    label: "Security",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <path d="M12 2l7 3v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V5l7-3z" />
      </svg>
    ),
  },
  {
    id: "saved",
    label: "Saved Papers",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <path d="M6 3h12v18l-6-4-6 4V3z" />
      </svg>
    ),
  },
  {
    id: "data",
    label: "Data & Privacy",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
        <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
      </svg>
    ),
  },
];

export default function SettingsPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("account");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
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
      <main className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-slate-900">
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            Settings
          </h1>
          <p className="mb-8 text-sm text-slate-500 dark:text-slate-400">
            Manage your account, security, and data.
          </p>

          <div className="flex flex-col gap-8 sm:flex-row">
            <nav className="flex shrink-0 gap-1 overflow-x-auto sm:w-56 sm:flex-col sm:overflow-visible">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              {activeTab === "account" && <AccountTab />}
              {activeTab === "security" && <SecurityTab />}
              {activeTab === "saved" && <SavedTab />}
              {activeTab === "data" && <DataTab />}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}


function AccountTab() {
  const { user } = useAuth();
  const [isResending, setIsResending] = useState(false);
  const [resendSent, setResendSent] = useState(false);

  if (!user) return null;

  async function handleResend() {
    setIsResending(true);
    try {
      await resendVerification();
      setResendSent(true);
    } catch {
      
    } finally {
      setIsResending(false);
    }
  }

  const memberSince = new Date(user.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Account
        </h2>

        <SettingRow label="Email">
          <p className="text-sm text-slate-900 dark:text-slate-100">{user.email}</p>
          {!user.is_verified && (
            <div className="mt-2">
              <p className="text-xs text-amber-600 dark:text-amber-500">
                Your email isn&apos;t verified yet.
              </p>
              <button
                onClick={handleResend}
                disabled={isResending}
                className="mt-2 rounded-md border border-amber-300 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50 dark:border-amber-700 dark:text-amber-400 dark:hover:bg-amber-950"
              >
                {isResending ? "Sending..." : resendSent ? "Sent — check your inbox" : "Resend verification email"}
              </button>
            </div>
          )}
          {user.is_verified && (
            <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              Verified
            </span>
          )}
        </SettingRow>

        <SettingRow label="Member since">
          <p className="text-sm text-slate-900 dark:text-slate-100">{memberSince}</p>
        </SettingRow>

        <SettingRow label="Change email" comingSoon>
          <p className="text-sm text-slate-400 dark:text-slate-500">
            Changing your account email isn&apos;t supported yet.
          </p>
        </SettingRow>
      </div>
    </div>
  );
}


function SecurityTab() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setStatus("error");
      setErrorMessage("New passwords don't match.");
      return;
    }

    setStatus("submitting");
    try {
      await changePassword(currentPassword, newPassword);
      setStatus("success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      setStatus("error");
      setErrorMessage(e instanceof ApiError ? e.message : "Something went wrong.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Security
        </h2>

        <div className="border-b border-slate-100 py-4 dark:border-slate-700">
          <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Change password
          </p>
          <form onSubmit={handleSubmit} className="max-w-sm space-y-3">
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />

            {status === "error" && errorMessage && (
              <p className="text-xs text-red-600">{errorMessage}</p>
            )}
            {status === "success" && (
              <p className="text-xs text-emerald-600 dark:text-emerald-500">Password updated.</p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {status === "submitting" ? "Updating..." : "Update password"}
            </button>
          </form>
          <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
            Forgot your current password instead?{" "}
            <Link href="/forgot-password" className="text-blue-600 hover:underline">
              Reset it by email
            </Link>
            .
          </p>
        </div>

        <SettingRow label="Two-factor authentication" comingSoon>
          <p className="text-sm text-slate-400 dark:text-slate-500">
            Adds an extra step when signing in. Not available yet.
          </p>
        </SettingRow>

        <SettingRow label="Active sessions">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You&apos;re signed in with a session that lasts 7 days from login. We don&apos;t yet
            support viewing or revoking individual sessions — for now, changing your password
            or clearing cookies is the way to sign out everywhere.
          </p>
        </SettingRow>
      </div>
    </div>
  );
}


function SavedTab() {
  const [papers, setPapers] = useState<SearchResult[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCancelled = false;
    getSavedPapers(1, 5)
      .then((res) => {
        if (isCancelled) return;
        setPapers(res.results);
        setTotal(res.total_results);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
        Saved Papers
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-md bg-slate-100 dark:bg-slate-700" />
          ))}
        </div>
      ) : total === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          You haven&apos;t saved any papers yet. Bookmark papers from search results to see them here.
        </p>
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            You have {total} saved paper{total === 1 ? "" : "s"}.
          </p>
          <ul className="mb-4 divide-y divide-slate-100 dark:divide-slate-700">
            {papers.map((paper) => (
              <li key={paper.id} className="py-3">
                <Link
                  href={`/papers/${paper.id}`}
                  className="text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                >
                  {paper.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/saved" className="text-sm text-blue-600 hover:underline">
            View all saved papers →
          </Link>
        </>
      )}
    </div>
  );
}


function DataTab() {
  const { user } = useAuth();
  const [isExporting, setIsExporting] = useState(false);

  async function handleExport() {
    if (!user) return;
    setIsExporting(true);
    try {
      const allSaved: SearchResult[] = [];
      const pageSize = 100;
      let page = 1;
      let totalPages = 1;

      do {
        const res = await getSavedPapers(page, pageSize);
        allSaved.push(...res.results);
        totalPages = res.total_pages;
        page += 1;
      } while (page <= totalPages);

      const exportPayload = {
        exported_at: new Date().toISOString(),
        account: {
          email: user.email,
          is_verified: user.is_verified,
          created_at: user.created_at,
        },
        saved_papers: allSaved.map((p) => ({
          id: p.id,
          title: p.title,
        })),
      };

      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "scholarsearch-data-export.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Data & Privacy
        </h2>

        <SettingRow label="Export your data">
          <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
            Download a copy of your account info and saved papers as a JSON file.
          </p>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {isExporting ? "Preparing..." : "Download my data (JSON)"}
          </button>
        </SettingRow>

        <div className="border-t border-slate-100 pt-4 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-red-700 dark:text-red-500">Delete account</p>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-700 dark:text-slate-400">
              Coming soon
            </span>
          </div>
          <p className="mb-3 mt-1 text-sm text-slate-500 dark:text-slate-400">
            Permanently delete your account and all saved papers. This can&apos;t be undone.
          </p>
          <button
            disabled
            className="cursor-not-allowed rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-400 opacity-60 dark:border-red-900 dark:text-red-600"
          >
            Delete account
          </button>
        </div>
      </div>
    </div>
  );
}


function SettingRow({
  label,
  comingSoon,
  children,
}: {
  label: string;
  comingSoon?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-slate-100 py-4 last:border-b-0 dark:border-slate-700">
      <div className="mb-1 flex items-center gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
        {comingSoon && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 dark:bg-slate-700 dark:text-slate-400">
            Coming soon
          </span>
        )}
      </div>
      {children}
    </div>
  );
}