import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DBarList } from "../chart/bar-list";
import { DDataTable } from "../data-table/data-table";

afterEach(cleanup);
const rows = Array.from({ length: 12 }, (_, i) => ({ id: String(i), name: `Row ${i}` }));
const columns = [{ key: "name", label: "Nama" }];
const items = Array.from({ length: 5 }, (_, i) => ({ id: String(i), label: `L${i}`, value: 10 - i }));

describe("row stagger", () => {
  it("DDataTable rows carry an index only when animate is set", () => {
    const on = render(<DDataTable columns={columns} data={rows} animate />);
    const staggered = [...on.container.querySelectorAll("tbody tr.ds-row-in")];
    expect(staggered).toHaveLength(12);
    expect((staggered[3] as HTMLElement).style.getPropertyValue("--i")).toBe("3");
    on.unmount();
    expect(render(<DDataTable columns={columns} data={rows} />).container.querySelector(".ds-row-in")).toBeNull();
  });

  it("DBarList list rows stagger only with animate", () => {
    const on = render(<DBarList aria-label="b" items={items} animate />);
    expect(on.container.querySelectorAll("li.ds-row-in")).toHaveLength(4);
    on.unmount();
    expect(render(<DBarList aria-label="b" items={items} />).container.querySelector(".ds-row-in")).toBeNull();
  });
});
