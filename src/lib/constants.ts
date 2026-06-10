/**
 * Display metadata for status enums: labels and the semantic color tokens
 * used by badges. Centralizing this keeps color usage consistent and makes
 * the UI exhaustive over each union (a missing case is a type error).
 */

import type {
  DeploymentStatus,
  IncidentSeverity,
  IncidentStatus,
  TaskPriority,
  TaskStatus,
  ReleaseStatus,
  ApiHealth,
} from "@/types";

/** Tailwind-friendly tone keys consumed by the Badge component. */
export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export const DEPLOYMENT_STATUS_META: Record<
  DeploymentStatus,
  { label: string; tone: Tone }
> = {
  success: { label: "Success", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  rolled_back: { label: "Rolled back", tone: "warning" },
  in_progress: { label: "In progress", tone: "info" },
};

export const INCIDENT_SEVERITY_META: Record<
  IncidentSeverity,
  { label: string; tone: Tone }
> = {
  critical: { label: "Critical", tone: "danger" },
  high: { label: "High", tone: "warning" },
  medium: { label: "Medium", tone: "info" },
  low: { label: "Low", tone: "neutral" },
};

export const INCIDENT_STATUS_META: Record<
  IncidentStatus,
  { label: string; tone: Tone }
> = {
  open: { label: "Open", tone: "danger" },
  investigating: { label: "Investigating", tone: "warning" },
  mitigated: { label: "Mitigated", tone: "info" },
  resolved: { label: "Resolved", tone: "success" },
};

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; tone: Tone }
> = {
  todo: { label: "To do", tone: "neutral" },
  in_progress: { label: "In progress", tone: "info" },
  in_review: { label: "In review", tone: "warning" },
  done: { label: "Done", tone: "success" },
};

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; tone: Tone }
> = {
  urgent: { label: "Urgent", tone: "danger" },
  high: { label: "High", tone: "warning" },
  medium: { label: "Medium", tone: "info" },
  low: { label: "Low", tone: "neutral" },
};

export const RELEASE_STATUS_META: Record<
  ReleaseStatus,
  { label: string; tone: Tone }
> = {
  released: { label: "Released", tone: "success" },
  scheduled: { label: "Scheduled", tone: "info" },
  canceled: { label: "Canceled", tone: "neutral" },
};

export const API_HEALTH_META: Record<
  ApiHealth,
  { label: string; tone: Tone }
> = {
  operational: { label: "Operational", tone: "success" },
  degraded: { label: "Degraded", tone: "warning" },
  outage: { label: "Outage", tone: "danger" },
};

export const DATE_RANGE_OPTIONS = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "all", label: "All time" },
] as const;
