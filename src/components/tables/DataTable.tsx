import type { ReactNode } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

/** Declarative column definition for {@link DataTable}. */
export interface Column<T> {
  /** Stable key (used for React keys and as a default header id). */
  key: string;
  header: string;
  /** Render the cell for a given row. */
  render: (row: T) => ReactNode;
  /** Optional alignment; defaults to left. */
  align?: "left" | "right";
  /** Optional extra classes for the cell. */
  className?: string;
}

export interface DataTableProps<T> {
  rows: readonly T[];
  columns: ReadonlyArray<Column<T>>;
  getRowId: (row: T) => string;
  /** Loading flag: renders skeleton rows. */
  isLoading?: boolean;
  /** Empty-state copy when there are no rows. */
  emptyTitle?: string;
  emptyDescription?: string;
}

/**
 * Generic, strongly-typed table.
 *
 * One component renders every table in the app (deployments, incidents, tasks,
 * releases). Each consumer supplies typed columns, so cell renderers are fully
 * type-checked against the row shape — no `any`.
 */
export function DataTable<T>({
  rows,
  columns,
  getRowId,
  isLoading = false,
  emptyTitle = "No results",
  emptyDescription = "Try adjusting your filters or search.",
}: DataTableProps<T>) {
  if (isLoading) {
    return <TableSkeleton columns={columns.length} />;
  }

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-surface-border text-left">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-slate-500",
                  col.align === "right" && "text-right",
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={getRowId(row)}
              className="border-b border-surface-border/60 transition-colors last:border-0 hover:bg-surface-overlay/50"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    "px-4 py-3 text-slate-300",
                    col.align === "right" && "text-right tabular-nums",
                    col.className,
                  )}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TableSkeleton({ columns }: { columns: number }) {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: 5 }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((__, colIdx) => (
            <Skeleton key={colIdx} className="h-4 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
