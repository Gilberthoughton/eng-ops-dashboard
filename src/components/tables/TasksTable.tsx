import { Badge } from "@/components/ui/Badge";
import { Column, DataTable } from "@/components/tables/DataTable";
import { TASK_PRIORITY_META, TASK_STATUS_META } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/utils";
import type { EngineeringTask } from "@/types";

export interface TasksTableProps {
  rows: readonly EngineeringTask[];
  isLoading?: boolean;
  now: Date;
}

export function TasksTable({ rows, isLoading, now }: TasksTableProps) {
  const columns: Array<Column<EngineeringTask>> = [
    {
      key: "title",
      header: "Task",
      render: (t) => <span className="font-medium text-slate-200">{t.title}</span>,
    },
    { key: "assignee", header: "Assignee", render: (t) => t.assignee },
    {
      key: "status",
      header: "Status",
      render: (t) => {
        const meta = TASK_STATUS_META[t.status];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    {
      key: "priority",
      header: "Priority",
      render: (t) => {
        const meta = TASK_PRIORITY_META[t.priority];
        return <Badge tone={meta.tone}>{meta.label}</Badge>;
      },
    },
    {
      key: "points",
      header: "Points",
      align: "right",
      render: (t) => t.storyPoints,
    },
    {
      key: "updated",
      header: "Updated",
      align: "right",
      render: (t) => (
        <span className="text-slate-400">
          {formatRelativeTime(t.updatedAt, now)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(t) => t.id}
      isLoading={isLoading}
      emptyTitle="No tasks"
      emptyDescription="No engineering tasks match the current filters."
    />
  );
}
