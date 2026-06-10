/**
 * Pure, framework-agnostic helpers.
 *
 * Everything here is deterministic and side-effect free, which makes it
 * trivial to unit-test and safe to use in both server and client components.
 */

import type { DateRange } from "@/types";

/**
 * Conditionally join class names, dropping falsy values.
 * A tiny, dependency-free alternative to `clsx`.
 */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

/** Format an integer with thousands separators: 12345 -> "12,345". */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/** Format a number compactly: 12345 -> "12.3K", 1500000 -> "1.5M". */
export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Format a signed percentage: 12.3 -> "+12.3%", -4 -> "-4.0%". */
export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

/**
 * Format an ISO date/datetime as "Mar 5, 2025". Returns "—" if invalid.
 *
 * Formatting is pinned to UTC so the output is independent of the host
 * timezone — this keeps server and client render identical (no hydration
 * mismatch) and avoids off-by-one errors on date-only strings.
 */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Human-friendly relative time: "3h ago", "2d ago", "just now". */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "—";

  const seconds = Math.round((now.getTime() - then.getTime()) / 1000);
  if (seconds < 45) return "just now";

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;

  const months = Math.round(days / 30);
  if (months < 12) return `${months}mo ago`;

  return `${Math.round(months / 12)}y ago`;
}

/** Format a duration in seconds as "1m 5s" / "45s" / "1h 2m". */
export function formatDuration(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`;

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) {
    return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  return remMinutes ? `${hours}h ${remMinutes}m` : `${hours}h`;
}

/** Number of days represented by a {@link DateRange}; `Infinity` for "all". */
export function dateRangeToDays(range: DateRange): number {
  switch (range) {
    case "7d":
      return 7;
    case "30d":
      return 30;
    case "90d":
      return 90;
    case "all":
      return Infinity;
  }
}

/**
 * Keep only the trailing window of a date-stamped series.
 *
 * @param rows  Items carrying an ISO date in `dateKey`.
 * @param range Selected window.
 * @param now   Reference "today" (injectable for deterministic tests).
 */
export function filterByDateRange<T>(
  rows: readonly T[],
  range: DateRange,
  dateKey: keyof T,
  now: Date = new Date(),
): T[] {
  const days = dateRangeToDays(range);
  if (days === Infinity) return [...rows];

  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return rows.filter((row) => {
    const value = row[dateKey];
    if (typeof value !== "string") return false;
    const time = new Date(value).getTime();
    return !Number.isNaN(time) && time >= cutoff;
  });
}

/**
 * Case-insensitive substring search across the given keys of each row.
 * An empty/whitespace query returns the input unchanged.
 */
export function searchRows<T>(
  rows: readonly T[],
  query: string,
  keys: ReadonlyArray<keyof T>,
): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...rows];

  return rows.filter((row) =>
    keys.some((key) => {
      const value = row[key];
      return (
        typeof value === "string" && value.toLowerCase().includes(needle)
      );
    }),
  );
}

/** Filter rows by a `status` field; "all" disables the filter. */
export function filterByStatus<T extends { status: string }>(
  rows: readonly T[],
  status: string,
): T[] {
  if (status === "all") return [...rows];
  return rows.filter((row) => row.status === status);
}

/** Safe percentage change between two numbers. */
export function percentChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / previous) * 100;
}

/** Convert a snake_case status into "Title Case" for display. */
export function humanizeStatus(value: string): string {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
