/**
 * Deterministic mock dataset.
 *
 * A seeded pseudo-random generator produces a stable snapshot on every run,
 * so charts, tables, tests, and production builds are all reproducible. In a
 * real system this module would be replaced by network calls — the rest of the
 * app depends only on the {@link DashboardData} contract, not on this file.
 */

import type {
  ActiveUserPoint,
  BugResolutionPoint,
  DashboardData,
  Deployment,
  DeploymentStatus,
  DeploymentTrendPoint,
  EngineeringTask,
  Environment,
  FeatureVelocityPoint,
  Incident,
  IncidentSeverity,
  IncidentStatus,
  Release,
  ReleaseStatus,
  TaskPriority,
  TaskStatus,
} from "@/types";
import { percentChange } from "@/lib/utils";

// --- Seeded PRNG (mulberry32): deterministic, fast, good enough for mocks ---
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(0x5eed_1234);

function randInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function pick<T>(items: readonly T[]): T {
  // Length is always > 0 for our fixed pools; assert for noUncheckedIndexedAccess.
  return items[Math.floor(rand() * items.length)] as T;
}

/** Reference "now" — fixed so the dataset is fully deterministic. */
export const SNAPSHOT_NOW = new Date("2025-06-30T12:00:00.000Z");

const DAY_MS = 24 * 60 * 60 * 1000;

function isoDate(daysAgo: number): string {
  return new Date(SNAPSHOT_NOW.getTime() - daysAgo * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

function isoDateTime(daysAgo: number, hour: number): string {
  const d = new Date(SNAPSHOT_NOW.getTime() - daysAgo * DAY_MS);
  d.setUTCHours(hour, randInt(0, 59), 0, 0);
  return d.toISOString();
}

const SERVICES = [
  "api-gateway",
  "auth-service",
  "billing-service",
  "search-indexer",
  "notifications",
  "web-frontend",
  "data-pipeline",
  "recommendations",
] as const;

const ENGINEERS = [
  "Priya Nair",
  "Marcus Lee",
  "Sofia Alvarez",
  "Daniel Cohen",
  "Aisha Khan",
  "Tom Becker",
  "Wei Zhang",
  "Elena Rossi",
] as const;

const ENVIRONMENTS: readonly Environment[] = [
  "production",
  "staging",
  "development",
];

// ---------------------------------------------------------------------------
// Time-series builders
// ---------------------------------------------------------------------------

function buildDeploymentTrend(days: number): DeploymentTrendPoint[] {
  const out: DeploymentTrendPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const deployments = randInt(2, 14);
    const failures = rand() < 0.3 ? randInt(0, 2) : 0;
    out.push({ date: isoDate(i), deployments, failures });
  }
  return out;
}

function buildBugResolution(days: number): BugResolutionPoint[] {
  const out: BugResolutionPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    out.push({
      date: isoDate(i),
      opened: randInt(1, 9),
      resolved: randInt(1, 11),
    });
  }
  return out;
}

function buildActiveUsers(days: number): ActiveUserPoint[] {
  const out: ActiveUserPoint[] = [];
  let users = 18_500;
  for (let i = days - 1; i >= 0; i--) {
    // Gentle upward drift with daily noise.
    users += randInt(-120, 260);
    out.push({ date: isoDate(i), users });
  }
  return out;
}

function buildFeatureVelocity(sprints: number): FeatureVelocityPoint[] {
  const out: FeatureVelocityPoint[] = [];
  for (let i = sprints; i >= 1; i--) {
    const planned = randInt(18, 34);
    const delivered = Math.max(8, planned - randInt(0, 10));
    out.push({ sprint: `Sprint ${sprints - i + 1}`, planned, delivered });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Table builders
// ---------------------------------------------------------------------------

const DEPLOY_STATUSES: readonly DeploymentStatus[] = [
  "success",
  "success",
  "success",
  "failed",
  "rolled_back",
  "in_progress",
];

function buildDeployments(count: number): Deployment[] {
  return Array.from({ length: count }, (_, i) => {
    const daysAgo = Math.floor(i / 2);
    return {
      id: `dep_${String(1000 + i)}`,
      service: pick(SERVICES),
      environment: pick(ENVIRONMENTS),
      version: `v${randInt(1, 4)}.${randInt(0, 12)}.${randInt(0, 9)}`,
      status: pick(DEPLOY_STATUSES),
      author: pick(ENGINEERS),
      durationSeconds: randInt(35, 640),
      timestamp: isoDateTime(daysAgo, randInt(8, 19)),
    };
  });
}

const INCIDENT_SEVERITIES: readonly IncidentSeverity[] = [
  "critical",
  "high",
  "medium",
  "low",
];
const INCIDENT_STATUSES: readonly IncidentStatus[] = [
  "open",
  "investigating",
  "mitigated",
  "resolved",
];
const INCIDENT_TITLES = [
  "Elevated 5xx error rate",
  "Checkout latency spike",
  "Auth token refresh failures",
  "Search results stale",
  "Webhook delivery backlog",
  "Database connection pool exhausted",
  "CDN cache miss surge",
  "Notification delivery delays",
] as const;

function buildIncidents(count: number): Incident[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `inc_${String(2000 + i)}`,
    title: pick(INCIDENT_TITLES),
    service: pick(SERVICES),
    severity: pick(INCIDENT_SEVERITIES),
    status: pick(INCIDENT_STATUSES),
    assignee: pick(ENGINEERS),
    openedAt: isoDateTime(randInt(0, 12), randInt(0, 23)),
  }));
}

const TASK_STATUSES: readonly TaskStatus[] = [
  "todo",
  "in_progress",
  "in_review",
  "done",
];
const TASK_PRIORITIES: readonly TaskPriority[] = [
  "urgent",
  "high",
  "medium",
  "low",
];
const TASK_TITLES = [
  "Add rate limiting to public API",
  "Migrate billing to event sourcing",
  "Improve search relevance scoring",
  "Refactor auth middleware",
  "Add OpenTelemetry tracing",
  "Optimize image pipeline",
  "Implement audit logging",
  "Roll out feature flag service",
  "Harden webhook retries",
  "Add dark-mode design tokens",
] as const;

function buildTasks(count: number): EngineeringTask[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `task_${String(3000 + i)}`,
    title: pick(TASK_TITLES),
    assignee: pick(ENGINEERS),
    status: pick(TASK_STATUSES),
    priority: pick(TASK_PRIORITIES),
    storyPoints: pick([1, 2, 3, 5, 8] as const),
    updatedAt: isoDateTime(randInt(0, 14), randInt(0, 23)),
  }));
}

const RELEASE_STATUSES: readonly ReleaseStatus[] = [
  "released",
  "released",
  "scheduled",
  "canceled",
];
const RELEASE_NAMES = [
  "Polaris",
  "Quasar",
  "Nimbus",
  "Helios",
  "Aurora",
  "Vega",
  "Orion",
  "Lyra",
] as const;

function buildReleases(count: number): Release[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `rel_${String(4000 + i)}`,
    version: `2025.${String(count - i).padStart(2, "0")}`,
    name: pick(RELEASE_NAMES),
    status: pick(RELEASE_STATUSES),
    environment: pick(ENVIRONMENTS),
    changeCount: randInt(4, 48),
    date: isoDate(i * 7),
  }));
}

// ---------------------------------------------------------------------------
// Assemble the full snapshot
// ---------------------------------------------------------------------------

export function buildDashboardData(): DashboardData {
  const activeUsers = buildActiveUsers(90);
  const deploymentTrend = buildDeploymentTrend(90);

  const latestUsers = activeUsers.at(-1)?.users ?? 0;
  const priorUsers = activeUsers.at(-31)?.users ?? latestUsers;

  const deploymentsThisMonth = deploymentTrend
    .slice(-30)
    .reduce((sum, p) => sum + p.deployments, 0);
  const deploymentsPrevMonth = deploymentTrend
    .slice(-60, -30)
    .reduce((sum, p) => sum + p.deployments, 0);

  const tables = {
    deployments: buildDeployments(24),
    incidents: buildIncidents(12),
    tasks: buildTasks(20),
    releases: buildReleases(10),
  };

  const openBugs = tables.incidents.filter(
    (i) => i.status === "open" || i.status === "investigating",
  ).length;
  const featuresInProgress = tables.tasks.filter(
    (t) => t.status === "in_progress" || t.status === "in_review",
  ).length;

  return {
    generatedAt: SNAPSHOT_NOW.toISOString(),
    metrics: {
      activeUsers: {
        label: "Active Users",
        value: latestUsers,
        deltaPct: percentChange(latestUsers, priorUsers),
        trendPositiveIsGood: true,
        format: "compact",
      },
      openBugs: {
        label: "Open Bugs",
        value: 47 + openBugs,
        deltaPct: -8.4,
        trendPositiveIsGood: false,
        format: "number",
      },
      featuresInProgress: {
        label: "Features In Progress",
        value: featuresInProgress,
        deltaPct: 12.5,
        trendPositiveIsGood: true,
        format: "number",
      },
      deploymentsThisMonth: {
        label: "Deployments (30d)",
        value: deploymentsThisMonth,
        deltaPct: percentChange(deploymentsThisMonth, deploymentsPrevMonth),
        trendPositiveIsGood: true,
        format: "number",
      },
      apiHealth: "operational",
    },
    charts: {
      deploymentTrend,
      bugResolution: buildBugResolution(90),
      activeUsers,
      featureVelocity: buildFeatureVelocity(8),
    },
    tables,
  };
}
