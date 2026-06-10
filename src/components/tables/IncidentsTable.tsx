import { Badge } from "@/components/ui/Badge";
import { Column, DataTable } from "@/components/tables/DataTable";
import { INCIDENT_SEVERITY_META, INCIDENT_STATUS_META } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/utils";
import type { Incident } from "@/types";

export interface IncidentsTableProps {
  rows: readonly Incident[];
  isLoading?: boolean;
  now: Date;
}

export function IncidentsTable({ rows, isLoading, now }: IncidentsTableProps) {
  const columns: Array<Column<Incident>> = [
    {
      key: "title",
      header: "Incident",
      render: (i) => <span className="font-medium text-slate-200">{i.title}</span>,
    },
    { key: "service", header: "Service", render: (i) => i.service },
    {
      key: "severity",
      header: "Severity",
      render: (i) => {
        const meta = INCIDENT_SEVERITY_META[i.severity];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    {
      key: "status",
      header: "Status",
      render: (i) => {
        const meta = INCIDENT_STATUS_META[i.status];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    { key: "assignee", header: "Assignee", render: (i) => i.assignee },
    {
      key: "opened",
      header: "Opened",
      align: "right",
      render: (i) => (
        <span className="text-slate-400">
          {formatRelativeTime(i.openedAt, now)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(i) => i.id}
      isLoading={isLoading}
      emptyTitle="No active incidents"
      emptyDescription="Nothing matches the current filters — a good sign."
    />
  );
}
