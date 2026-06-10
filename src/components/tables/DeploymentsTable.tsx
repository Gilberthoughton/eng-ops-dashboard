import { Badge } from "@/components/ui/Badge";
import { Column, DataTable } from "@/components/tables/DataTable";
import { DEPLOYMENT_STATUS_META } from "@/lib/constants";
import { formatDuration, formatRelativeTime } from "@/lib/utils";
import type { Deployment } from "@/types";

export interface DeploymentsTableProps {
  rows: readonly Deployment[];
  isLoading?: boolean;
  now: Date;
}

export function DeploymentsTable({
  rows,
  isLoading,
  now,
}: DeploymentsTableProps) {
  const columns: Array<Column<Deployment>> = [
    {
      key: "service",
      header: "Service",
      render: (d) => <span className="font-medium text-slate-200">{d.service}</span>,
    },
    {
      key: "environment",
      header: "Environment",
      render: (d) => <span className="capitalize text-slate-400">{d.environment}</span>,
    },
    {
      key: "version",
      header: "Version",
      render: (d) => <span className="font-mono text-xs text-slate-400">{d.version}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (d) => {
        const meta = DEPLOYMENT_STATUS_META[d.status];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    { key: "author", header: "Author", render: (d) => d.author },
    {
      key: "duration",
      header: "Duration",
      align: "right",
      render: (d) => formatDuration(d.durationSeconds),
    },
    {
      key: "when",
      header: "Deployed",
      align: "right",
      render: (d) => (
        <span className="text-slate-400">
          {formatRelativeTime(d.timestamp, now)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(d) => d.id}
      isLoading={isLoading}
      emptyTitle="No deployments"
      emptyDescription="No deployments match the current filters."
    />
  );
}
