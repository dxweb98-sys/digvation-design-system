import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DChartDataTable } from "./data-table";

afterEach(cleanup);

describe("DChartDataTable", () => {
  it("renders a named table with column headers, rows and tonal cells", () => {
    render(
      <DChartDataTable
        aria-label="Data per hari"
        columns={[{ id: "date", label: "Tanggal" }, { id: "diff", label: "Selisih", align: "right" }]}
        rows={[
          { id: "1", cells: { date: "Sabtu, 14 Des", diff: { text: "106%", tone: "positive" } } },
          { id: "2", cells: { date: "Selasa, 10 Des", diff: { text: "24%", tone: "negative" } } },
        ]}
      />,
    );
    expect(screen.getByRole("table", { name: "Data per hari" })).toBeTruthy();
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Tanggal", "Selisih"]);
    expect(screen.getByText("106%").closest("[data-ds-part=delta]")?.className).toContain("success-soft");
    expect(screen.getByText("24%").closest("[data-ds-part=delta]")?.className).toContain("danger-soft");
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });
});
