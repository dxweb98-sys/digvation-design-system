import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DDropdown } from "../dropdown";
import { DFilterButton, DFilterChip, DPillGroup } from "./filter-controls";

afterEach(cleanup);

const options = [
  { value: "7d", label: "7 hari terakhir" },
  { value: "30d", label: "30 hari terakhir" },
];

describe("DPillGroup", () => {
  it("marks only the selected pill as pressed and reports the chosen value", () => {
    const onChange = vi.fn();
    render(<DPillGroup aria-label="Periode" options={options} value="7d" onChange={onChange} />);
    expect(screen.getByRole("group", { name: "Periode" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "7 hari terakhir" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "30 hari terakhir" }).getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "30 hari terakhir" }));
    expect(onChange).toHaveBeenCalledWith("30d");
  });
});

describe("DFilterButton", () => {
  it("renders icon, label and chevron split by two short dividers; active turns it blue", () => {
    const { container, rerender } = render(<DFilterButton label="Filter" />);
    const button = screen.getByRole("button", { name: "Filter" });
    expect(button.querySelectorAll("span[aria-hidden='true'].w-px")).toHaveLength(2);
    expect(button.querySelectorAll("svg")).toHaveLength(2);
    expect(button.className).toContain("text-(--color-text)");
    rerender(<DFilterButton label="Filter" active />);
    expect(container.querySelector("[data-active]")?.className).toContain("text-(--color-brand)");
  });

  it("works as a DDropdown trigger and opens the popover", () => {
    render(
      <DDropdown contentRole="dialog" trigger={() => <DFilterButton label="Filter" />}>
        <p>Isi filter</p>
      </DDropdown>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    expect(screen.getByText("Isi filter")).toBeTruthy();
  });
});

describe("DFilterChip", () => {
  it("shows a muted label with a strong value and a labelled remove button", () => {
    const onRemove = vi.fn();
    render(<DFilterChip label="Bandingkan" value="Tahun lalu" onRemove={onRemove} />);
    expect(screen.getByText("Tahun lalu").tagName).toBe("STRONG");
    fireEvent.click(screen.getByRole("button", { name: "Hapus filter Bandingkan" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("has no button when it cannot be removed", () => {
    render(<DFilterChip label="Bandingkan" value="Tahun lalu" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
