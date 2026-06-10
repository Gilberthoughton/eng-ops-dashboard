import { Badge } from "@/components/ui/Badge";
import { Column, DataTable } from "@/components/tables/DataTable";
import { RELEASE_STATUS_META } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Release } from "@/types";

export interface ReleasesTableProps {
  rows: readonly Release[];
  isLoading?: boolean;
}

export function ReleasesTable({ rows, isLoading }: ReleasesTableProps) {
  const columns: Array<Column<Release>> = [
    {
      key: "version",
      header: "Version",
      render: (r) => <span className="font-mono text-xs text-slate-300">{r.version}</span>,
    },
    {
      key: "name",
      header: "Name",
      render: (r) => <span className="font-medium text-slate-200">{r.name}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (r) => {
        const meta = RELEASE_STATUS_META[r.status];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    {
      key: "environment",
      header: "Environment",
      render: (r) => <span className="capitalize text-slate-400">{r.environment}</span>,
    },
    {
      key: "changes",
      header: "Changes",
      align: "right",
      render: (r) => r.changeCount,
    },
    {
      key: "date",
      header: "Date",
      align: "right",
      render: (r) => <span className="text-slate-400">{formatDate(r.date)}</span>,
    },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(r) => r.id}
      isLoading={isLoading}
      emptyTitle="No releases"
      emptyDescription="No releases match the current filters."
    />
  );
}
