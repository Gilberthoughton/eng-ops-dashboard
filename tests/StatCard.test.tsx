import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatCard } from "@/components/stats/StatCard";
import type { Metric } from "@/types";

function makeMetric(overrides: Partial<Metric> = {}): Metric {
  return {
    label: "Active Users",
    value: 19250,
    deltaPct: 5.2,
    trendPositiveIsGood: true,
    format: "compact",
    ...overrides,
  };
}

describe("StatCard", () => {
  it("renders the label and compact value", () => {
    render(<StatCard metric={makeMetric()} />);
    expect(screen.getByText("Active Users")).toBeInTheDocument();
    expect(screen.getByText("19.3K")).toBeInTheDocument();
  });

  it("renders an absolute number when format is 'number'", () => {
    render(
      <StatCard
        metric={makeMetric({ value: 1234, format: "number", label: "Open Bugs" })}
      />,
    );
    expect(screen.getByText("1,234")).toBeInTheDocument();
  });

  it("colors a rising 'good' metric green (up + positive-is-good)", () => {
    render(<StatCard metric={makeMetric({ deltaPct: 5.2 })} />);
    const delta = screen.getByText("+5.2%");
    expect(delta).toHaveClass("text-status-success");
  });

  it("colors a rising 'bad' metric red (up + positive-is-bad)", () => {
    render(
      <StatCard
        metric={makeMetric({
          label: "Open Bugs",
          deltaPct: 8.0,
          trendPositiveIsGood: false,
          format: "number",
        })}
      />,
    );
    const delta = screen.getByText("+8.0%");
    expect(delta).toHaveClass("text-status-danger");
  });

  it("colors a falling 'bad' metric green (down + positive-is-bad)", () => {
    render(
      <StatCard
        metric={makeMetric({
          label: "Open Bugs",
          deltaPct: -8.0,
          trendPositiveIsGood: false,
          format: "number",
        })}
      />,
    );
    expect(screen.getByText("-8.0%")).toHaveClass("text-status-success");
  });
});
