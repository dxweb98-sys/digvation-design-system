import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DDataTable } from "./data-table";

afterEach(cleanup);

interface Row {
  id: string;
  name: string;
  locked: boolean;
}

const rows: Row[] = [
  { id: "1", name: "Alpha", locked: false },
  { id: "2", name: "Beta", locked: true },
];
const columns = [{ key: "name", label: "Name" }];

function openMenu(rowIndex: number) {
  const triggers = document.querySelectorAll<HTMLElement>(
    "tbody span.cursor-pointer.size-8",
  );
  fireEvent.click(triggers[rowIndex]);
}

describe("DDataTable action menu", () => {
  it("runs the action with its row without triggering row click, and honors show()", () => {
    const onEdit = vi.fn();
    const onRowClick = vi.fn();
    render(
      <DDataTable<Row>
        columns={columns}
        data={rows}
        rowKey="id"
        onRowClick={onRowClick}
        actions={[
          { label: "Edit row", onClick: onEdit },
          { label: "Delete row", onClick: vi.fn(), variant: "danger", show: (r) => !r.locked },
        ]}
      />,
    );

    openMenu(0);
    const menu = screen.getAllByText("Edit row")[0].closest("div");
    expect(menu?.className).toContain("px-1.5");
    expect(screen.getAllByText("Delete row").length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByText("Edit row")[0]);
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(rows[0]);
    expect(onRowClick).not.toHaveBeenCalled();
  });
});

describe("DDataTable toolbar", () => {
  it("keeps search/filters and headerActions in one wrapping row", () => {
    render(
      <DDataTable<Row>
        columns={columns}
        data={rows}
        rowKey="id"
        searchable
        filters={<div>filter body</div>}
        headerActions={<button type="button">Add item</button>}
      />,
    );

    const actions = screen.getByRole("button", { name: "Add item" }).parentElement;
    const row = actions?.parentElement;
    expect(row?.className).toContain("flex-wrap");
    expect(actions?.className).not.toContain("w-full");
    expect(row?.children).toHaveLength(2);
  });
});
