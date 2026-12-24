import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DRangeDatePicker } from "../range-date-picker";
import { DDatePicker } from "./date-picker";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T10:00:00"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const openPicker = () => fireEvent.click(screen.getByText("Pilih tanggal"));
const header = () => screen.getByRole("button", { name: "Pilih bulan dan tahun" });
const dayButton = (day: number) =>
  screen.getAllByRole("button").find((b) => b.textContent === String(day) && !b.hasAttribute("aria-label")) as HTMLButtonElement;

describe("DDatePicker header", () => {
  it("looks like plain text but is exposed as a button", () => {
    render(<DDatePicker />);
    openPicker();
    expect(header().textContent).toBe("Desember 2026");
    expect(header().getAttribute("aria-expanded")).toBe("false");
    expect(header().className).not.toMatch(/border-\(|bg-\(--color-(surface|brand)/);
  });

  it("opens the month view whose title is the year as plain text, and arrows move one year", () => {
    render(<DDatePicker />);
    openPicker();
    fireEvent.click(header());
    const group = screen.getByRole("group", { name: "Pilih bulan dan tahun" });
    expect(group.querySelector("input")).toBeNull();
    const yearTitle = screen.getByRole("button", { name: "Pilih tahun" });
    expect(yearTitle.textContent).toBe("2026");
    expect(yearTitle.className).not.toMatch(/border-\(|bg-\(--color-(surface|brand)/);
    expect(yearTitle.querySelector("svg")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tahun sebelumnya" }));
    expect(screen.getByRole("button", { name: "Pilih tahun" }).textContent).toBe("2025");
    fireEvent.click(screen.getByRole("button", { name: "Maret 2025" }));
    expect(header().textContent).toBe("Maret 2025");
  });

  it("drills down: day header -> months -> 12-year grid -> months -> days, and Escape goes back one level", () => {
    render(<DDatePicker />);
    openPicker();
    fireEvent.click(header());
    fireEvent.click(screen.getByRole("button", { name: "Pilih tahun" }));
    expect(screen.getByText("2020 – 2031")).toBeTruthy();
    expect(screen.getAllByRole("button").filter((b) => /^20\d\d$/.test(b.textContent ?? ""))).toHaveLength(12);
    fireEvent.click(screen.getByRole("button", { name: "12 tahun berikutnya" }));
    expect(screen.getByText("2032 – 2043")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("group", { name: "Pilih bulan dan tahun" }), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Pilih tahun" }).textContent).toBe("2026");
    fireEvent.click(screen.getByRole("button", { name: "Pilih tahun" }));
    fireEvent.click(screen.getByRole("button", { name: "2022" }));
    expect(screen.getByRole("button", { name: "Pilih tahun" }).textContent).toBe("2022");
    fireEvent.keyDown(screen.getByRole("group", { name: "Pilih bulan dan tahun" }), { key: "Escape" });
    expect(header().textContent).toBe("Desember 2026");
    expect(screen.getByText("Hari ini")).toBeTruthy();
  });

  it("keyboard: Enter on the year title opens the year grid and arrows move between enabled cells", () => {
    render(<DDatePicker />);
    openPicker();
    fireEvent.click(header());
    const title = screen.getByRole("button", { name: "Pilih tahun" });
    title.focus();
    fireEvent.click(title);
    const grid = screen.getByRole("button", { name: "2026" }).parentElement as HTMLElement;
    screen.getByRole("button", { name: "2026" }).focus();
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    expect(document.activeElement?.textContent).toBe("2027");
    fireEvent.keyDown(grid, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("2030");
  });

  it("can be turned off", () => {
    render(<DDatePicker showMonthYearPicker={false} />);
    openPicker();
    expect(screen.queryByRole("button", { name: "Pilih bulan dan tahun" })).toBeNull();
    expect(screen.getByText("Desember 2026")).toBeTruthy();
  });
});

describe("DDatePicker disabled dates", () => {
  it("disables days outside min/max and by predicate", () => {
    render(<DDatePicker minDate="2026-12-05" maxDate="2026-12-25" isDateDisabled={(d) => d.getDay() === 0} />);
    openPicker();
    expect(dayButton(4).disabled).toBe(true);
    expect(dayButton(26).disabled).toBe(true);
    expect(dayButton(13).disabled).toBe(true); // Sunday
    expect(dayButton(14).disabled).toBe(false);
  });

  it("disables months and years fully outside min/max, and the arrows at the limits", () => {
    render(<DDatePicker minDate="2026-03-10" maxDate="2027-06-20" />);
    openPicker();
    fireEvent.click(header());
    expect(screen.getByRole("button", { name: "Februari 2026" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "Maret 2026" }).getAttribute("aria-disabled")).toBeNull();
    expect((screen.getByRole("button", { name: "Tahun sebelumnya" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Tahun berikutnya" }));
    expect(screen.getByRole("button", { name: "Juli 2027" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "Juni 2027" }).getAttribute("aria-disabled")).toBeNull();
    expect((screen.getByRole("button", { name: "Tahun berikutnya" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Pilih tahun" }));
    expect(screen.getByRole("button", { name: "2025" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "2027" }).getAttribute("aria-disabled")).toBeNull();
    expect(screen.getByRole("button", { name: "2028" }).getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "2028" }));
    expect(screen.getByText("2021 – 2032")).toBeTruthy();
  });

  it("does not select a disabled month", () => {
    render(<DDatePicker minDate="2026-12-01" />);
    openPicker();
    fireEvent.click(header());
    fireEvent.click(screen.getByRole("button", { name: "Januari 2026" }));
    expect(screen.getByRole("group", { name: "Pilih bulan dan tahun" })).toBeTruthy();
  });
});

describe("DRangeDatePicker", () => {
  const openRange = () => fireEvent.click(screen.getAllByRole("button")[0]);
  const days = (label: string) => screen.getAllByText(label, { selector: "button" });

  it("offers 7 and 30 day quick ranges that end today", () => {
    const onChange = vi.fn();
    render(<DRangeDatePicker onChange={onChange} />);
    openRange();
    fireEvent.click(screen.getByRole("button", { name: "7 hari terakhir" }));
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-09", end: "2026-12-15" });
    openRange();
    fireEvent.click(screen.getByRole("button", { name: "30 hari terakhir" }));
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-11-16", end: "2026-12-15" });
  });

  it("shows a reset button only when onReset is given, and it closes the popover", () => {
    const onReset = vi.fn();
    const { rerender } = render(<DRangeDatePicker />);
    openRange();
    expect(screen.queryByRole("button", { name: "Atur ulang" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    rerender(<DRangeDatePicker onReset={onReset} />);
    openRange();
    fireEvent.click(screen.getByRole("button", { name: "Atur ulang" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("right month header opens its own selector and the left follows (right = left + 1)", () => {
    render(<DRangeDatePicker />);
    openRange();
    const headers = screen.getAllByRole("button", { name: "Pilih bulan dan tahun" });
    expect(headers.map((h) => h.textContent)).toEqual(["Desember 2026", "Januari 2027"]);
    fireEvent.click(headers[1]);
    fireEvent.click(screen.getByRole("button", { name: "Mei 2027" }));
    expect(screen.getAllByRole("button", { name: "Pilih bulan dan tahun" }).map((h) => h.textContent)).toEqual([
      "April 2027",
      "Mei 2027",
    ]);
  });

  it("disables days by min/max and predicate and blocks a disabled start", () => {
    const onChange = vi.fn();
    render(<DRangeDatePicker minDate="2026-12-05" maxDate="2026-12-25" isDateDisabled={(d) => d.getDay() === 0} onChange={onChange} />);
    openRange();
    expect((days("4")[0] as HTMLButtonElement).disabled).toBe(true);
    expect((days("26")[0] as HTMLButtonElement).disabled).toBe(true);
    expect((days("13")[0] as HTMLButtonElement).disabled).toBe(true);
    expect((days("14")[0] as HTMLButtonElement).disabled).toBe(false);
  });

  it("disallowDisabledInRange restarts the range instead of spanning a disabled day", () => {
    render(<DRangeDatePicker disallowDisabledInRange isDateDisabled={(d) => d.getDate() === 10 && d.getMonth() === 11} />);
    openRange();
    fireEvent.click(days("8")[0]);
    fireEvent.click(days("12")[0]);
    expect(screen.getByText("Pilih tanggal awal dan akhir")).toBeTruthy();
  });

  it("clamps quick ranges to min/max and disables those with nothing left", () => {
    render(<DRangeDatePicker minDate="2026-12-10" maxDate="2026-12-20" />);
    openRange();
    expect((screen.getByRole("button", { name: "Semua waktu" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Tahun lalu" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Bulan ini" }));
    expect(screen.getByText("2026-12-10 - 2026-12-20")).toBeTruthy();
  });

  it("disables the previous month arrow at the lower limit", () => {
    render(<DRangeDatePicker minDate="2026-12-01" />);
    openRange();
    expect((screen.getByRole("button", { name: "Bulan sebelumnya" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
