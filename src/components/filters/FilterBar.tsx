"use client";

import { Select } from "@/components/ui/Select";
import { SearchInput } from "@/components/ui/SearchInput";
import { DATE_RANGE_OPTIONS, TASK_STATUS_META } from "@/lib/constants";
import { useDashboardStore } from "@/store/dashboardStore";
import type { DateRange, StatusValue, TaskStatus } from "@/types";

const TASK_STATUS_OPTIONS: ReadonlyArray<{
  value: TaskStatus | "all";
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  ...(
    Object.entries(TASK_STATUS_META) as Array<
      [TaskStatus, { label: string }]
    >
  ).map(([value, meta]) => ({ value, label: meta.label })),
];

/**
 * Global filter bar. Date range drives charts and time-scoped tables; search
 * filters table rows; task-status scopes the Engineering Tasks table. State
 * lives in the Zustand store so any panel can react to it.
 */
export function FilterBar() {
  const filters = useDashboardStore((s) => s.filters);
  const setDateRange = useDashboardStore((s) => s.setDateRange);
  const setSearch = useDashboardStore((s) => s.setSearch);
  const setStatus = useDashboardStore((s) => s.setStatus);
  const resetFilters = useDashboardStore((s) => s.resetFilters);

  const isDirty =
    filters.dateRange !== "30d" ||
    filters.search !== "" ||
    filters.status !== "all";

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-surface-border bg-surface-raised p-4">
      <Select<DateRange>
        id="filter-date-range"
        label="Date range"
        value={filters.dateRange}
        options={DATE_RANGE_OPTIONS}
        onChange={setDateRange}
        className="w-44"
      />

      <Select<TaskStatus | "all">
        id="filter-task-status"
        label="Task status"
        value={(filters.status as TaskStatus | "all") ?? "all"}
        options={TASK_STATUS_OPTIONS}
        onChange={(value) => setStatus(value as StatusValue | "all")}
        className="w-44"
      />

      <div className="min-w-[220px] flex-1">
        <SearchInput
          id="filter-search"
          label="Search"
          value={filters.search}
          onChange={setSearch}
          placeholder="Search services, titles, people…"
        />
      </div>

      {isDirty ? (
        <button
          type="button"
          onClick={resetFilters}
          className="h-9 rounded-md border border-surface-border px-3 text-sm text-slate-300 transition-colors hover:bg-surface-overlay focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          Reset
        </button>
      ) : null}
    </div>
  );
}
