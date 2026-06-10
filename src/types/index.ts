/**
 * Domain types for the Engineering Operations Dashboard.
 *
 * These are the single source of truth shared across the API service layer,
 * the Zustand store, and every component. Keeping them centralized means a
 * change to the backend contract surfaces as type errors everywhere it matters.
 */

// ---------------------------------------------------------------------------
// Enumerations (string-literal unions — exhaustive and self-documenting)
// ---------------------------------------------------------------------------

export type ApiHealth = "operational" | "degraded" | "outage";

export type DeploymentStatus =
  | "success"
  | "failed"
  | "rolled_back"
  | "in_progress";

export type Environment = "production" | "staging" | "development";

export type IncidentSeverity = "critical" | "high" | "medium" | "low";

export type IncidentStatus =
  | "open"
  | "investigating"
  | "mitigated"
  | "resolved";

export type TaskStatus = "todo" | "in_progress" | "in_review" | "done";

export type TaskPriority = "urgent" | "high" | "medium" | "low";

export type ReleaseStatus = "released" | "scheduled" | "canceled";

/** Generic status union used by the cross-cutting status filter. */
export type StatusValue =
  | DeploymentStatus
  | IncidentStatus
  | TaskStatus
  | ReleaseStatus;

// ---------------------------------------------------------------------------
// KPI / summary metrics
// ---------------------------------------------------------------------------

/** A single headline metric with period-over-period delta. */
export interface Metric {
  label: string;
  value: number;
  /** Percentage change vs. the previous comparable period. */
  deltaPct: number;
  /** Whether an increase is good (users) or bad (open bugs). */
  trendPositiveIsGood: boolean;
  format: "number" | "compact";
}

export interface MetricsSummary {
  activeUsers: Metric;
  openBugs: Metric;
  featuresInProgress: Metric;
  deploymentsThisMonth: Metric;
  apiHealth: ApiHealth;
}

// ---------------------------------------------------------------------------
// Time-series data for charts
// ---------------------------------------------------------------------------

export interface DeploymentTrendPoint {
  date: string; // ISO date (YYYY-MM-DD)
  deployments: number;
  failures: number;
}

export interface BugResolutionPoint {
  date: string;
  opened: number;
  resolved: number;
}

export interface ActiveUserPoint {
  date: string;
  users: number;
}

export interface FeatureVelocityPoint {
  sprint: string;
  planned: number;
  delivered: number;
}

export interface ChartData {
  deploymentTrend: DeploymentTrendPoint[];
  bugResolution: BugResolutionPoint[];
  activeUsers: ActiveUserPoint[];
  featureVelocity: FeatureVelocityPoint[];
}

// ---------------------------------------------------------------------------
// Tabular records
// ---------------------------------------------------------------------------

export interface Deployment {
  id: string;
  service: string;
  environment: Environment;
  version: string;
  status: DeploymentStatus;
  author: string;
  durationSeconds: number;
  timestamp: string; // ISO datetime
}

export interface Incident {
  id: string;
  title: string;
  service: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  assignee: string;
  openedAt: string; // ISO datetime
}

export interface EngineeringTask {
  id: string;
  title: string;
  assignee: string;
  status: TaskStatus;
  priority: TaskPriority;
  storyPoints: number;
  updatedAt: string; // ISO datetime
}

export interface Release {
  id: string;
  version: string;
  name: string;
  status: ReleaseStatus;
  environment: Environment;
  changeCount: number;
  date: string; // ISO date
}

export interface TableData {
  deployments: Deployment[];
  incidents: Incident[];
  tasks: EngineeringTask[];
  releases: Release[];
}

// ---------------------------------------------------------------------------
// Aggregate payload returned by the API service layer
// ---------------------------------------------------------------------------

export interface DashboardData {
  metrics: MetricsSummary;
  charts: ChartData;
  tables: TableData;
  /** When the snapshot was generated (ISO datetime). */
  generatedAt: string;
}

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

export type DateRange = "7d" | "30d" | "90d" | "all";

export interface DashboardFilters {
  dateRange: DateRange;
  /** Free-text search applied to table rows. */
  search: string;
  /** Active status filter applied to table rows ("all" = no filter). */
  status: StatusValue | "all";
}

/** Async lifecycle status used by the store for loading/error/empty states. */
export type RequestStatus = "idle" | "loading" | "success" | "error";
