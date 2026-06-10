import { describe, expect, it } from "vitest";
import {
  cn,
  dateRangeToDays,
  filterByDateRange,
  filterByStatus,
  formatCompact,
  formatDate,
  formatDuration,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  humanizeStatus,
  percentChange,
  searchRows,
} from "@/lib/utils";

describe("cn", () => {
  it("joins truthy class names and drops falsy ones", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });
});

describe("number formatting", () => {
  it("formats with thousands separators", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });

  it("formats compact values", () => {
    expect(formatCompact(12345)).toBe("12.3K");
    expect(formatCompact(1_500_000)).toBe("1.5M");
  });

  it("formats signed percentages", () => {
    expect(formatPercent(12.34)).toBe("+12.3%");
    expect(formatPercent(-4)).toBe("-4.0%");
    expect(formatPercent(0)).toBe("0.0%");
  });
});

describe("date & duration formatting", () => {
  it("formats a valid ISO date", () => {
    expect(formatDate("2025-03-05")).toBe("Mar 5, 2025");
  });

  it("returns an em dash for invalid dates", () => {
    expect(formatDate("not-a-date")).toBe("—");
  });

  it("formats durations", () => {
    expect(formatDuration(45)).toBe("45s");
    expect(formatDuration(65)).toBe("1m 5s");
    expect(formatDuration(120)).toBe("2m");
    expect(formatDuration(3720)).toBe("1h 2m");
  });

  it("formats relative time against a reference now", () => {
    const now = new Date("2025-06-30T12:00:00.000Z");
    expect(formatRelativeTime("2025-06-30T11:59:30.000Z", now)).toBe("just now");
    expect(formatRelativeTime("2025-06-30T09:00:00.000Z", now)).toBe("3h ago");
    expect(formatRelativeTime("2025-06-28T12:00:00.000Z", now)).toBe("2d ago");
  });
});

describe("dateRangeToDays", () => {
  it("maps ranges to day counts", () => {
    expect(dateRangeToDays("7d")).toBe(7);
    expect(dateRangeToDays("30d")).toBe(30);
    expect(dateRangeToDays("90d")).toBe(90);
    expect(dateRangeToDays("all")).toBe(Infinity);
  });
});

describe("filterByDateRange", () => {
  const now = new Date("2025-06-30T12:00:00.000Z");
  const rows = [
    { date: "2025-06-29" }, // 1 day ago
    { date: "2025-06-20" }, // 10 days ago
    { date: "2025-05-01" }, // ~60 days ago
  ];

  it("keeps only rows within the window", () => {
    expect(filterByDateRange(rows, "7d", "date", now)).toHaveLength(1);
    expect(filterByDateRange(rows, "30d", "date", now)).toHaveLength(2);
  });

  it("returns all rows for the 'all' range", () => {
    expect(filterByDateRange(rows, "all", "date", now)).toHaveLength(3);
  });
});

describe("searchRows", () => {
  const rows = [
    { service: "api-gateway", author: "Priya" },
    { service: "auth-service", author: "Marcus" },
  ];

  it("matches case-insensitively across keys", () => {
    expect(searchRows(rows, "AUTH", ["service", "author"])).toHaveLength(1);
    expect(searchRows(rows, "priya", ["service", "author"])).toHaveLength(1);
  });

  it("returns all rows for an empty query", () => {
    expect(searchRows(rows, "   ", ["service"])).toHaveLength(2);
  });

  it("returns no rows when nothing matches", () => {
    expect(searchRows(rows, "zzz", ["service"])).toHaveLength(0);
  });
});

describe("filterByStatus", () => {
  const rows = [{ status: "open" }, { status: "resolved" }];

  it("filters by exact status", () => {
    expect(filterByStatus(rows, "open")).toHaveLength(1);
  });

  it("disables filtering when status is 'all'", () => {
    expect(filterByStatus(rows, "all")).toHaveLength(2);
  });
});

describe("percentChange", () => {
  it("computes change", () => {
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(50, 100)).toBe(-50);
  });

  it("handles a zero baseline", () => {
    expect(percentChange(0, 0)).toBe(0);
    expect(percentChange(10, 0)).toBe(100);
  });
});

describe("humanizeStatus", () => {
  it("title-cases snake_case", () => {
    expect(humanizeStatus("in_progress")).toBe("In Progress");
    expect(humanizeStatus("open")).toBe("Open");
  });
});
