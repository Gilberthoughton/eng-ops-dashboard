"use client";

import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { API_HEALTH_META } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { useDashboardStore } from "@/store/dashboardStore";

/** Top bar: page title, API health pill, snapshot date, and refresh control. */
export function Header() {
  const data = useDashboardStore((s) => s.data);
  const status = useDashboardStore((s) => s.status);
  const fetchDashboard = useDashboardStore((s) => s.fetchDashboard);

  const health = data?.metrics.apiHealth;
  const healthMeta = health ? API_HEALTH_META[health] : null;
  const isLoading = status === "loading";

  return (
    <header className="flex h-16 items-center justify-between border-b border-surface-border bg-surface-raised px-5">
      <div>
        <h1 className="text-base font-semibold text-slate-100">
          Engineering Operations
        </h1>
        <p className="text-xs text-slate-500">
          {data
            ? `Snapshot · ${formatDate(data.generatedAt)}`
            : "Loading snapshot…"}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {healthMeta ? (
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-xs text-slate-500">API health</span>
            <Badge tone={healthMeta.tone}>
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-current"
                aria-hidden="true"
              />
              {healthMeta.label}
            </Badge>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => fetchDashboard()}
          disabled={isLoading}
          className="flex h-9 items-center gap-2 rounded-md border border-surface-border px-3 text-sm text-slate-200 transition-colors hover:bg-surface-overlay disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          {isLoading ? <Spinner className="h-4 w-4" /> : <RefreshIcon />}
          Refresh
        </button>
      </div>
    </header>
  );
}

function RefreshIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5" />
    </svg>
  );
}
