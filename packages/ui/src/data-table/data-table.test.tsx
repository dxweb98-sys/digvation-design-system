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
  const add = <button type="button">Add item</button>;

  it("keeps search, filter trigger and headerActions on one row from sm up, and on phones gives search its own full row", () => {
    render(<DDataTable<Row> columns={columns} data={rows} rowKey="id" searchable filters={<div>filter body</div>} headerActions={add} />);
    const actions = screen.getByRole("button", { name: "Add item" }).parentElement;
    const row = actions?.parentElement;
    expect(row?.className).toContain("sm:flex-nowrap");
    expect(row?.className).toContain("flex-wrap");
    expect(actions?.className).toContain("shrink-0");
    expect(actions?.className).toContain("max-sm:w-full");
    expect(row?.children).toHaveLength(2);
    const group = row?.firstElementChild;
    expect(group?.className).toContain("min-w-0");
    expect(group?.className).toContain("basis-full");
    expect(group?.className).toContain("sm:flex-1");
    expect(group?.querySelector("button[aria-label]")?.className).toContain("shrink-0");
  });

  it("tab order is search, filter trigger, header action", () => {
    render(<DDataTable<Row> columns={columns} data={rows} rowKey="id" searchable filters={<div>filter body</div>} headerActions={add} />);
    const order = [...document.querySelectorAll("button, input")].map((el) => el.getAttribute("aria-label") ?? el.textContent);
    expect(order.indexOf("Add item")).toBeGreaterThan(order.findIndex((label) => /filter/i.test(String(label))));
  });

  it("expands and collapses the filter region and gives a filter bar the full width", () => {
    render(
      <DDataTable<Row> columns={columns} data={rows} rowKey="id" filters={<div data-ds-component="filter-bar">filter body</div>} />,
    );
    const body = screen.getByText("filter body");
    expect(body.parentElement?.className).toContain("filter-bar]]:w-full");
    expect(body.closest(".grid")?.className).toContain("grid-rows-[0fr]");
    fireEvent.click(screen.getByRole("button", { name: /filter/i }));
    expect(body.closest(".grid")?.className).toContain("grid-rows-[1fr]");
    fireEvent.click(screen.getByRole("button", { name: /filter/i }));
    expect(body.closest(".grid")?.className).toContain("grid-rows-[0fr]");
  });

  it("renders only what is provided", () => {
    const { container, rerender } = render(<DDataTable<Row> columns={columns} data={rows} rowKey="id" headerActions={add} />);
    expect(screen.getByRole("button", { name: "Add item" })).toBeTruthy();
    expect(container.querySelector("button[aria-label]")).toBeNull();
    rerender(<DDataTable<Row> columns={columns} data={rows} rowKey="id" />);
    expect(container.querySelector("[data-ds-component='search-input']")).toBeNull();
    expect(screen.queryByRole("button", { name: "Add item" })).toBeNull();
  });
});
