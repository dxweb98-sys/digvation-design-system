import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DBarList } from "./bar-list";
import { DChartFrame, DChartLegend, DChartTooltip } from "./chart-parts";
import { DDonutChart } from "./donut-chart";
import { DLineChart } from "./line-chart";

afterEach(cleanup);

const segments = [
  { id: "cash", label: "Tunai", value: 2902600, valueLabel: "Rp 2,9 jt" },
  { id: "bank", label: "Transfer bank", value: 400000, valueLabel: "Rp 400 rb" },
  { id: "qris", label: "QRIS", value: 99550, valueLabel: "Rp 99,6 rb" },
  { id: "none", label: "Voucher", value: 0, valueLabel: "Rp 0" },
];

describe("DDonutChart", () => {
  it("draws arcs only for non-zero segments, lists all in the legend below, and shows the total", () => {
    const { container } = render(<DDonutChart aria-label="Komposisi" segments={segments} total={{ label: "Total", value: "Rp 3,4 jt" }} />);
    expect(container.querySelectorAll("svg path")).toHaveLength(3);
    expect(screen.getByText("Voucher")).toBeTruthy();
    expect(screen.getByText("Rp 3,4 jt")).toBeTruthy();
    const root = container.querySelector("[data-ds-component='donut-chart']") as HTMLElement;
    expect(root.className).toContain("flex-col");
    expect(screen.getByText("85%")).toBeTruthy();
  });

  it("supports a right legend and no legend", () => {
    const { container, rerender } = render(<DDonutChart aria-label="x" segments={segments} legend="right" />);
    expect((container.firstElementChild as HTMLElement).className).toContain("flex-row");
    rerender(<DDonutChart aria-label="x" segments={segments} legend="none" />);
    expect(container.querySelector("[data-ds-component='chart-legend']")).toBeNull();
  });

  it("shows the hovered segment value in the centre and reports active changes", () => {
    const onActiveChange = vi.fn();
    render(<DDonutChart aria-label="x" segments={segments} total={{ label: "Total", value: "Rp 3,4 jt" }} onActiveChange={onActiveChange} />);
    fireEvent.mouseEnter(screen.getByText("Transfer bank"));
    expect(onActiveChange).toHaveBeenCalledWith("bank");
    expect(screen.getAllByText("Rp 400 rb").length).toBeGreaterThan(1);
  });

  it("renders the empty state for a zero total, never a full ring", () => {
    const { container } = render(<DDonutChart aria-label="x" segments={[{ id: "a", label: "A", value: 0 }]} />);
    expect(container.querySelector("svg")).toBeNull();
    expect(screen.getByText("Belum ada data.")).toBeTruthy();
  });

  it("renders loading and error states", () => {
    const { container, rerender } = render(<DDonutChart aria-label="x" segments={segments} loading />);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    rerender(<DDonutChart aria-label="x" segments={segments} error="Gagal" />);
    expect(screen.getByRole("alert").textContent).toBe("Gagal");
  });

  it("exposes an accessible name per segment with its value and percent", () => {
    render(<DDonutChart aria-label="x" segments={segments} />);
    expect(screen.getByRole("img", { name: "Tunai: Rp 2,9 jt, 85%" })).toBeTruthy();
  });
});

describe("DChartLegend scroll hint", () => {
  it("makes an overflowing legend a focusable labelled region with a fade that hides at the end", () => {
    const items = Array.from({ length: 8 }, (_, i) => ({ id: `i${i}`, label: `Row ${i}` }));
    const dims = { scrollHeight: 400, clientHeight: 100 };
    Object.defineProperty(HTMLElement.prototype, "scrollHeight", { configurable: true, get: () => dims.scrollHeight });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: () => dims.clientHeight });
    render(<DChartLegend items={items} maxHeight={100} aria-label="Legenda" />);
    const region = screen.getByRole("region");
    expect(region.getAttribute("tabindex")).toBe("0");
    expect(region.getAttribute("aria-label")).toContain("8 baris");
    expect(screen.getByTestId("scroll-fade").className).toContain("opacity-100");
    expect(screen.getByTestId("scroll-thumb")).toBeTruthy();
    Object.defineProperty(region, "scrollTop", { configurable: true, value: 300 });
    act(() => {
      fireEvent.scroll(region);
    });
    expect(screen.getByTestId("scroll-fade").className).toContain("opacity-0");
    expect(region.getAttribute("aria-label")).toBe("Legenda");
    delete (HTMLElement.prototype as unknown as Record<string, unknown>).scrollHeight;
    delete (HTMLElement.prototype as unknown as Record<string, unknown>).clientHeight;
  });
});

const series = [
  { id: "now", label: "Periode ini", points: [{ label: "13 Des", value: 900000 }, { label: "14 Des", value: 1240000 }, { label: "15 Des", value: 0 }] },
  { id: "prev", label: "Periode lalu", points: [{ label: "13 Des", value: 700000 }, { label: "14 Des", value: 650000 }, { label: "15 Des", value: 200000 }] },
];

describe("DLineChart", () => {
  it("renders a dashed comparison line, a smooth path and a hidden data table", () => {
    const { container } = render(<DLineChart aria-label="Tren" series={series} />);
    const paths = Array.from(container.querySelectorAll("svg path[stroke-dasharray]"));
    expect(paths).toHaveLength(1);
    expect(container.querySelector("svg path[d*='C']")).not.toBeNull();
    expect(screen.getAllByRole("row").length).toBe(4);
  });

  it("shows empty and error as a soft panel with a message and an optional hint", () => {
    const { container, rerender } = render(<DChartFrame title="Tren" empty="Belum ada transaksi" emptyHint="Pilih periode lebih panjang." />);
    const panel = container.querySelector("[data-ds-part='chart-state']");
    expect(panel?.textContent).toBe("Belum ada transaksiPilih periode lebih panjang.");
    rerender(<DChartFrame title="Tren" error="Grafik tidak bisa dimuat" errorHint="Periksa koneksi." />);
    expect(screen.getByRole("alert").textContent).toBe("Grafik tidak bisa dimuatPeriksa koneksi.");
    rerender(<DChartFrame title="Tren" error />);
    expect(screen.getByRole("alert").textContent).toBe("Grafik tidak bisa dimuatPeriksa koneksi, lalu muat ulang.");
  });

  it("shows a static legend for a page-level comparison, without a menu", () => {
    const { container, rerender } = render(<DLineChart aria-label="Tren" series={series} compareLabel="Periode sebelumnya" />);
    const legend = container.querySelector("[data-ds-component='chart-key']");
    expect(legend?.textContent).toContain("Periode sebelumnya");
    expect(legend?.querySelector("button")).toBeNull();
    rerender(<DLineChart aria-label="Tren" series={series} compare="none" compareLabel="Periode sebelumnya" />);
    expect(container.querySelector("[data-ds-component='chart-key']")).toBeNull();
  });

  it("keeps zero values as real points and shows the attached tooltip with a difference line via keyboard", () => {
    const { container } = render(<DLineChart aria-label="Tren" series={series} formatTooltipValue={(n) => `Rp ${n}`} />);
    const group = screen.getByRole("group", { name: "Tren" });
    group.focus();
    fireEvent.keyDown(group, { key: "ArrowRight" });
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(container.querySelector("[data-ds-component='chart-tooltip']")?.textContent).toContain("Rp 1240000");
    expect(container.querySelector("[data-ds-component='chart-tooltip'] [data-delta-icon='up']")).not.toBeNull();
    expect(container.querySelector("[data-ds-component='chart-tooltip']")?.textContent).toContain("lebih tinggi");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(container.querySelector("[data-ds-component='chart-tooltip']")?.textContent).toContain("Rp 0");
    expect(container.querySelector("[aria-live='polite']")?.textContent).toContain("Periode ini Rp 0");
    fireEvent.keyDown(group, { key: "Escape" });
    expect(container.querySelector("[data-ds-component='chart-tooltip']")).toBeNull();
  });

  it("supports a controlled active index and tooltip none", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<DLineChart aria-label="Tren" series={series} activeIndex={0} onActiveIndexChange={onChange} />);
    expect(container.querySelector("[data-ds-component='chart-tooltip']")).not.toBeNull();
    fireEvent.keyDown(screen.getByRole("group"), { key: "End" });
    expect(onChange).toHaveBeenCalledWith(2);
    rerender(<DLineChart aria-label="Tren" series={series} activeIndex={0} tooltip="none" />);
    expect(container.querySelector("[data-ds-component='chart-tooltip']")).toBeNull();
  });

  it("renders loading, empty and error states", () => {
    const { container, rerender } = render(<DLineChart aria-label="Tren" series={series} loading />);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    rerender(<DLineChart aria-label="Tren" series={[{ id: "a", label: "A", points: [] }]} />);
    expect(screen.getByRole("status").textContent).toBe("Belum ada data.");
    rerender(<DLineChart aria-label="Tren" series={series} error="Gagal memuat" />);
    expect(screen.getByRole("alert").textContent).toBe("Gagal memuat");
  });
});

describe("DBarList", () => {
  const items = [
    { id: "a", label: "Potong rambut", value: 900000, secondaryLabel: "9 kali" },
    { id: "b", label: "Hair coloring", value: 1200000, secondaryLabel: "4 kali", valueLabel: "Rp 1,2 jt", delta: { direction: "up" as const, text: "18%" } },
    { id: "c", label: "Pedicure", value: 200000 },
  ];
  it("highlights rank 1 with count, share of total, revenue and an accessible delta", () => {
    const { container } = render(<DBarList aria-label="Layanan" items={items} valueFormat={(n) => `Rp ${n / 1000} rb`} />);
    const highlight = container.querySelector("[data-ds-part='highlight']") as HTMLElement;
    expect(highlight.textContent).toContain("Terlaris");
    expect(highlight.textContent).toContain("Hair coloring");
    expect(highlight.textContent).toContain("4 kali · 52% dari total");
    expect(highlight.textContent).toContain("Rp 1,2 jt");
    const delta = container.querySelector("[data-ds-part='delta']") as HTMLElement;
    expect(delta.querySelector("[data-delta-icon='up']")?.getAttribute("aria-hidden")).toBe("true");
    expect(delta.textContent?.replace(/\s+/g, " ").trim()).toBe("naik 18% dari periode lalu");
    expect(delta.className).toContain("success");
  });
  it("hides the delta line when no comparison data is given", () => {
    const { container } = render(<DBarList aria-label="Layanan" items={items.map(({ delta, ...rest }) => rest)} />);
    expect(container.querySelector("[data-ds-part='delta']")).toBeNull();
  });
  it("draws one stacked share bar with width by revenue share, then a list for ranks 2+", () => {
    const { container } = render(<DBarList aria-label="Layanan" items={items} limit={3} valueFormat={(n) => `Rp ${n / 1000} rb`} />);
    const segments = Array.from(container.querySelectorAll<HTMLElement>("[data-ds-part='share-bar'] > span"));
    expect(segments.map((s) => s.style.flex)).toEqual(["1200000 1 0%", "900000 1 0%", "200000 1 0%"]);
    expect(segments[0].style.background).toContain("var(--color-brand)");
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain("2");
    expect(rows[0].textContent).toContain("Potong rambut");
    expect(rows[0].textContent).toContain("9 kali");
    expect(rows[0].textContent).toContain("Rp 900 rb");
    expect(rows[0].textContent).toContain("39%");
  });
  it("renders loading, empty and error states", () => {
    const { container, rerender } = render(<DBarList aria-label="x" items={items} loading />);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    rerender(<DBarList aria-label="x" items={[]} />);
    expect(screen.getByRole("status").textContent).toBe("Belum ada data.");
    rerender(<DBarList aria-label="x" items={items} error />);
    expect(screen.getByRole("alert").textContent).toBe("Grafik tidak bisa dimuat");
  });
});

describe("DLineChart comparison", () => {
  it("compare=none hides the dashed series, its legend sample and the tooltip difference line", () => {
    const { container } = render(<DLineChart aria-label="Tren" series={series} compare="none" onCompareChange={() => undefined} activeIndex={1} />);
    expect(container.querySelectorAll("svg path[stroke-dasharray]")).toHaveLength(0);
    expect(container.querySelector("[data-ds-component='chart-tooltip']")?.textContent).not.toContain("lebih");
    expect(container.querySelector("[data-ds-component='chart-tooltip']")?.textContent).not.toContain("Periode lalu");
    const chip = screen.getByRole("button", { name: /Tidak ada/ });
    expect(chip.querySelector("svg line")).toBeNull();
  });
  it("shows the legend row only when onCompareChange is provided", () => {
    const { container, rerender } = render(<DLineChart aria-label="Tren" series={series} />);
    expect(container.querySelector("[data-ds-component='line-chart-legend']")).toBeNull();
    rerender(<DLineChart aria-label="Tren" series={series} onCompareChange={() => undefined} />);
    const legend = container.querySelector("[data-ds-component='line-chart-legend']") as HTMLElement;
    expect(legend.textContent).toContain("Periode ini");
    expect(legend.textContent).toContain("Bandingkan dengan");
    expect(screen.getByRole("button", { name: /Periode lalu/ }).getAttribute("aria-haspopup")).toBe("listbox");
  });
  it("offers only the given compare options and marks the active one", () => {
    render(<DLineChart aria-label="Tren" series={series} compare="previous_period" onCompareChange={() => undefined} compareOptions={["none", "previous_period"]} />);
    fireEvent.click(screen.getByRole("button", { name: /Periode lalu/ }));
    const options = screen.getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["Tidak ada", "Periode lalu"]);
    expect(options[1].getAttribute("aria-selected")).toBe("true");
    expect(options[1].querySelector("svg")).not.toBeNull();
    expect(screen.queryByRole("option", { name: "Tahun lalu" })).toBeNull();
  });
  it("is keyboard operable: arrows open and move, Enter selects, Escape closes and returns focus", () => {
    const onChange = vi.fn();
    render(<DLineChart aria-label="Tren" series={series} compare="previous_period" onCompareChange={onChange} />);
    const chip = screen.getByRole("button", { name: /Periode lalu/ });
    chip.focus();
    fireEvent.keyDown(chip, { key: "ArrowDown" });
    const list = screen.getByRole("listbox");
    expect(document.activeElement).toBe(list);
    fireEvent.keyDown(list, { key: "ArrowDown" });
    fireEvent.keyDown(list, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("previous_year");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.activeElement).toBe(chip);
    fireEvent.keyDown(chip, { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(chip);
  });
  it("opens above the chip", () => {
    render(<DLineChart aria-label="Tren" series={series} onCompareChange={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: /Periode lalu/ }));
    expect(screen.getByRole("listbox").className).toContain("bottom-full");
  });
});

describe("DChartFrame granularity tabs", () => {
  it("renders quiet tabs without a box, marks the active one and reports changes", () => {
    const onChange = vi.fn();
    render(<DChartFrame title="Tren" granularity="day" onGranularityChange={onChange}><div /></DChartFrame>);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["Harian", "Mingguan", "Bulanan"]);
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tablist").className).toContain("bg-transparent");
    fireEvent.click(tabs[1]);
    expect(onChange).toHaveBeenCalledWith("week");
  });
  it("offers only the given granularities and renders no tabs without a handler", () => {
    const { rerender } = render(<DChartFrame title="Tren" granularity="day" granularityOptions={["day", "week"]} onGranularityChange={() => undefined}><div /></DChartFrame>);
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    rerender(<DChartFrame title="Tren"><div /></DChartFrame>);
    expect(screen.queryByRole("tablist")).toBeNull();
  });
});

describe("DChartFrame and DChartTooltip", () => {
  it("frames a chart with title, period and action, and swaps the body for state slots", () => {
    const { rerender } = render(
      <DChartFrame title="Tren pendapatan" period="Per hari" action={<button type="button">Ekspor</button>}>
        <div>chart body</div>
      </DChartFrame>,
    );
    expect(screen.getByRole("heading", { name: "Tren pendapatan" })).toBeTruthy();
    expect(screen.getByText("chart body")).toBeTruthy();
    rerender(<DChartFrame title="T" loading><div>chart body</div></DChartFrame>);
    expect(screen.queryByText("chart body")).toBeNull();
    rerender(<DChartFrame title="T" error><div>chart body</div></DChartFrame>);
    expect(screen.getByRole("alert").textContent).toBe("Grafik tidak bisa dimuatPeriksa koneksi, lalu muat ulang.");
    rerender(<DChartFrame title="T" empty="Kosong"><div>chart body</div></DChartFrame>);
    expect(screen.getByText("Kosong")).toBeTruthy();
  });
  it("tooltip lists a row per series and the difference line", () => {
    render(<DChartTooltip title="Sabtu, 14 Des" rows={[{ id: "a", label: "Periode ini", value: "Rp 1,24 jt", color: "red" }]} difference="Rp 590 rb lebih tinggi" />);
    expect(screen.getByText("Rp 1,24 jt")).toBeTruthy();
    expect(screen.getByText("Rp 590 rb lebih tinggi")).toBeTruthy();
  });
});

describe("Chart card skeletons", () => {
  it.each(["trend", "composition", "services"] as const)("%s skeleton is busy, labelled, text-free and neutral", (kind) => {
    const { container } = render(<DChartFrame title="Judul" period="Periode" loading skeleton={kind}><div>body</div></DChartFrame>);
    const card = container.querySelector("[data-skeleton]") as HTMLElement;
    expect(card.getAttribute("data-skeleton")).toBe(kind);
    expect(card.getAttribute("aria-busy")).toBe("true");
    expect(card.querySelector(".sr-only")?.textContent).toBe("Memuat...");
    expect(screen.queryByText("Judul")).toBeNull();
    expect(screen.queryByText("body")).toBeNull();
    expect(card.querySelectorAll(".ds-skel-sweep")).toHaveLength(1);
    expect(card.innerHTML).not.toMatch(/#[0-9a-f]{3,6}\b/i);
    expect(card.className).toContain("p-5");
  });
  it("trend skeleton mirrors the card: stat blocks, toolbar with 3 granularity bars, wave area and footer", () => {
    const { container } = render(<DChartFrame title="x" loading skeleton="trend" />);
    expect(container.querySelectorAll(".h-6.w-16.rounded-md")).toHaveLength(3);
    expect(container.querySelectorAll(".h-6.w-28")).toHaveLength(2);
    expect(container.querySelector("[data-ds-part='skeleton-wave']")).not.toBeNull();
    expect(container.querySelector(".border-t .h-3.w-28")).not.toBeNull();
  });
  it("composition has a grey ring and 3 legend rows; services has a highlight, a share bar and 3 rows", () => {
    const { container, rerender } = render(<DChartFrame title="x" loading skeleton="composition" />);
    expect(container.querySelector("[data-ds-part='skeleton-ring']")).not.toBeNull();
    expect(container.querySelectorAll(".gap-2\\.5")).toHaveLength(3);
    rerender(<DChartFrame title="x" loading skeleton="services" />);
    expect(container.querySelector(".h-\\[88px\\]")).not.toBeNull();
    expect(container.querySelector(".h-2\\.5.w-full.rounded-full")).not.toBeNull();
    expect(container.querySelectorAll(".gap-2\\.5")).toHaveLength(3);
  });
  it("the single shimmer sweep is hidden (static card) under prefers-reduced-motion", () => {
    const { container } = render(<DChartFrame title="x" loading skeleton="trend" />);
    const sweep = container.querySelector(".ds-skel-sweep") as HTMLElement;
    expect(sweep.className).toContain("motion-reduce:hidden");
    expect(sweep.getAttribute("aria-hidden")).toBe("true");
  });
  it("without a skeleton kind the frame keeps its generic loading body", () => {
    render(<DChartFrame title="Judul" loading />);
    expect(screen.getByText("Judul")).toBeTruthy();
  });
});
