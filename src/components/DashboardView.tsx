"use client";

import { useEffect, useMemo } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { FilterBar } from "@/components/filters/FilterBar";
import { StatCard, StatCardSkeleton } from "@/components/stats/StatCard";
import { ActiveUserGrowthChart } from "@/components/charts/ActiveUserGrowthChart";
import { BugResolutionChart } from "@/components/charts/BugResolutionChart";
import { DeploymentTrendChart } from "@/components/charts/DeploymentTrendChart";
import { FeatureVelocityChart } from "@/components/charts/FeatureVelocityChart";
import { DeploymentsTable } from "@/components/tables/DeploymentsTable";
import { IncidentsTable } from "@/components/tables/IncidentsTable";
import { ReleasesTable } from "@/components/tables/ReleasesTable";
import { TasksTable } from "@/components/tables/TasksTable";
import {
  filterByDateRange,
  filterByStatus,
  searchRows,
} from "@/lib/utils";
import { useDashboardStore } from "@/store/dashboardStore";

export function DashboardView() {
  const data = useDashboardStore((s) => s.data);
  const status = useDashboardStore((s) => s.status);
  const error = useDashboardStore((s) => s.error);
  const filters = useDashboardStore((s) => s.filters);
  const fetchDashboard = useDashboardStore((s) => s.fetchDashboard);

  // Fetch once on mount.
  useEffect(() => {
    if (status === "idle") {
      void fetchDashboard();
    }
  }, [status, fetchDashboard]);

  const now = useMemo(
    () => (data ? new Date(data.generatedAt) : new Date()),
    [data],
  );

  // Derived, filtered chart series (date-range scoped).
  const charts = useMemo(() => {
    if (!data) return null;
    const { dateRange } = filters;
    return {
      deploymentTrend: filterByDateRange(
        data.charts.deploymentTrend,
        dateRange,
        "date",
        now,
      ),
      bugResolution: filterByDateRange(
        data.charts.bugResolution,
        dateRange,
        "date",
        now,
      ),
      activeUsers: filterByDateRange(
        data.charts.activeUsers,
        dateRange,
        "date",
        now,
      ),
      // Sprint-based; not date-scoped.
      featureVelocity: data.charts.featureVelocity,
    };
  }, [data, filters, now]);

  // Derived, filtered table rows (date range + search [+ status for tasks]).
  const tables = useMemo(() => {
    if (!data) return null;
    const { dateRange, search, status: statusFilter } = filters;

    const deployments = searchRows(
      filterByDateRange(data.tables.deployments, dateRange, "timestamp", now),
      search,
      ["service", "author", "version"],
    );
    const incidents = searchRows(
      filterByDateRange(data.tables.incidents, dateRange, "openedAt", now),
      search,
      ["title", "service", "assignee"],
    );
    const tasks = searchRows(
      filterByStatus(
        filterByDateRange(data.tables.tasks, dateRange, "updatedAt", now),
        statusFilter,
      ),
      search,
      ["title", "assignee"],
    );
    const releases = searchRows(
      filterByDateRange(data.tables.releases, dateRange, "date", now),
      search,
      ["version", "name"],
    );

    return { deployments, incidents, tasks, releases };
  }, [data, filters, now]);

  const isInitialLoading = status === "loading" && !data;

  // Full-panel error (only when we have nothing to show).
  if (status === "error" && !data) {
    return (
      <div className="space-y-6">
        <FilterBar />
        <Card>
          <ErrorState
            message={error ?? "Unknown error"}
            onRetry={() => fetchDashboard()}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FilterBar />

      {/* KPI row */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {isInitialLoading || !data
          ? Array.from({ length: 4 }).map((_, i) => (
              <StatCardSkeleton key={i} />
            ))
          : [
              data.metrics.activeUsers,
              data.metrics.openBugs,
              data.metrics.featuresInProgress,
              data.metrics.deploymentsThisMonth,
            ].map((metric) => <StatCard key={metric.label} metric={metric} />)}
      </section>

      {/* Charts */}
      <section
        aria-label="Trends"
        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
      >
        <ChartPanel
          title="Deployment Trend"
          description="Daily deployments and failures"
        >
          {charts ? (
            <DeploymentTrendChart data={charts.deploymentTrend} />
          ) : (
            <ChartSkeleton />
          )}
        </ChartPanel>

        <ChartPanel
          title="Bug Resolution"
          description="Bugs opened vs. resolved"
        >
          {charts ? (
            <BugResolutionChart data={charts.bugResolution} />
          ) : (
            <ChartSkeleton />
          )}
        </ChartPanel>

        <ChartPanel
          title="Active User Growth"
          description="Daily active users"
        >
          {charts ? (
            <ActiveUserGrowthChart data={charts.activeUsers} />
          ) : (
            <ChartSkeleton />
          )}
        </ChartPanel>

        <ChartPanel
          title="Feature Delivery Velocity"
          description="Planned vs. delivered story points per sprint"
        >
          {charts ? (
            <FeatureVelocityChart data={charts.featureVelocity} />
          ) : (
            <ChartSkeleton />
          )}
        </ChartPanel>
      </section>

      {/* Tables */}
      <section aria-label="Operational tables" className="space-y-4">
        <TablePanel
          title="Recent Deployments"
          count={tables?.deployments.length}
        >
          <DeploymentsTable
            rows={tables?.deployments ?? []}
            isLoading={isInitialLoading}
            now={now}
          />
        </TablePanel>

        <TablePanel title="Active Incidents" count={tables?.incidents.length}>
          <IncidentsTable
            rows={tables?.incidents ?? []}
            isLoading={isInitialLoading}
            now={now}
          />
        </TablePanel>

        <TablePanel title="Engineering Tasks" count={tables?.tasks.length}>
          <TasksTable
            rows={tables?.tasks ?? []}
            isLoading={isInitialLoading}
            now={now}
          />
        </TablePanel>

        <TablePanel title="Release History" count={tables?.releases.length}>
          <ReleasesTable
            rows={tables?.releases ?? []}
            isLoading={isInitialLoading}
          />
        </TablePanel>
      </section>
    </div>
  );
}

function ChartPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <CardBody>{children}</CardBody>
    </Card>
  );
}

function TablePanel({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader
        title={title}
        action={
          typeof count === "number" ? (
            <span className="rounded-full bg-surface-overlay px-2 py-0.5 text-xs font-medium text-slate-400">
              {count}
            </span>
          ) : null
        }
      />
      {children}
    </Card>
  );
}

function ChartSkeleton() {
  return <Skeleton className="h-72 w-full" />;
}
