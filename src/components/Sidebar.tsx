import { SearchFacets } from "@/types/paper";

interface SidebarProps {
  facets: SearchFacets | null;
  isLoading: boolean;
}

export default function Sidebar({ facets, isLoading }: SidebarProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <SidebarSkeleton />
        <SidebarSkeleton />
        <SidebarSkeleton />
      </div>
    );
  }

  if (!facets) return null;

  const hasAnyData =
    facets.top_authors.length > 0 ||
    facets.top_venues.length > 0 ||
    facets.year_histogram.length > 0;

  if (!hasAnyData) return null;

  return (
    <div className="space-y-4">
      {facets.top_authors.length > 0 && (
        <SidebarCard title="Top Authors">
          <ul className="space-y-2.5">
            {facets.top_authors.map((author) => {
              const maxCount = facets.top_authors[0].paper_count;
              const widthPct = Math.max(12, (author.paper_count / maxCount) * 100);
              return (
                <li key={author.id} className="relative">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate text-slate-700 dark:text-slate-300">
                      {author.name}
                    </span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {author.paper_count}
                    </span>
                  </div>
                  <div className="mt-1 h-1 w-full rounded-full bg-slate-100 dark:bg-slate-700">
                    <div
                      className="h-1 rounded-full bg-blue-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </SidebarCard>
      )}

      {facets.top_venues.length > 0 && (
        <SidebarCard title="Top Venues">
          <ul className="space-y-2">
            {facets.top_venues.map((venue) => (
              <li
                key={venue.name}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate text-slate-700 dark:text-slate-300">
                  {venue.name}
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                  {venue.paper_count}
                </span>
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}

      {facets.year_histogram.length > 0 && (
        <SidebarCard title="Publications by Year">
          <div className="flex h-24 items-end gap-1">
            {facets.year_histogram.map((yf) => {
              const maxCount = Math.max(...facets.year_histogram.map((y) => y.count));
              const heightPct = Math.max(8, (yf.count / maxCount) * 100);
              return (
                <div
                  key={yf.year}
                  className="group relative flex-1"
                  style={{ height: "100%" }}
                >
                  <div className="flex h-full flex-col justify-end">
                    <div
                      className="w-full rounded-t bg-blue-500 transition-colors group-hover:bg-blue-600"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    {yf.year}: {yf.count}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>{facets.year_histogram[0].year}</span>
            <span>{facets.year_histogram[facets.year_histogram.length - 1].year}</span>
          </div>
        </SidebarCard>
      )}
    </div>
  );
}

function SidebarCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {title}
      </h3>
      {children}
    </div>
  );
}

function SidebarSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-3 h-3 w-20 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-700" />
        <div className="h-3 w-3/4 rounded bg-slate-100 dark:bg-slate-700" />
        <div className="h-3 w-5/6 rounded bg-slate-100 dark:bg-slate-700" />
      </div>
    </div>
  );
}