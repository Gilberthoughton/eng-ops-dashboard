import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Column, DataTable } from "@/components/tables/DataTable";

interface Row {
  id: string;
  name: string;
  count: number;
}

const columns: Array<Column<Row>> = [
  { key: "name", header: "Name", render: (r) => r.name },
  { key: "count", header: "Count", align: "right", render: (r) => r.count },
];

const rows: Row[] = [
  { id: "1", name: "alpha", count: 3 },
  { id: "2", name: "beta", count: 7 },
];

describe("DataTable", () => {
  it("renders headers and rows", () => {
    render(<DataTable rows={rows} columns={columns} getRowId={(r) => r.id} />);
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("alpha")).toBeInTheDocument();
    expect(screen.getByText("beta")).toBeInTheDocument();
    // One header row + two body rows.
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  it("renders the empty state when there are no rows", () => {
    render(
      <DataTable
        rows={[]}
        columns={columns}
        getRowId={(r) => r.id}
        emptyTitle="Nothing here"
      />,
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("renders a skeleton (no table) while loading", () => {
    render(
      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        isLoading
      />,
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByText("alpha")).not.toBeInTheDocument();
  });
});
