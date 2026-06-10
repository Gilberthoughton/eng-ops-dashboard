import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatCompact, formatNumber, formatPercent } from "@/lib/utils";
import type { Metric } from "@/types";

export interface StatCardProps {
  metric: Metric;
}

/** Headline KPI tile with a directional, semantically-colored delta. */
export function StatCard({ metric }: StatCardProps) {
  const formatted =
    metric.format === "compact"
      ? formatCompact(metric.value)
      : formatNumber(metric.value);

  const isUp = metric.deltaPct > 0;
  const isFlat = metric.deltaPct === 0;
  // "Good" depends on the metric: more users good, more bugs bad.
  const isGood = isFlat
    ? true
    : isUp === metric.trendPositiveIsGood;

  return (
    <Card className="p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {metric.label}
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-100">
        {formatted}
      </p>
      <div className="mt-2 flex items-center gap-1.5 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 font-medium tabular-nums",
            isFlat
              ? "text-slate-400"
              : isGood
                ? "text-status-success"
                : "text-status-danger",
          )}
        >
          {!isFlat && (
            <span aria-hidden="true">{isUp ? "▲" : "▼"}</span>
          )}
          {formatPercent(metric.deltaPct)}
        </span>
        <span className="text-slate-500">vs. previous period</span>
      </div>
    </Card>
  );
}

/** Loading placeholder matching the StatCard footprint. */
export function StatCardSkeleton() {
  return (
    <Card className="p-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-3 h-8 w-28" />
      <Skeleton className="mt-3 h-3 w-32" />
    </Card>
  );
}
