import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DStatCard, DStatCardGroup } from "./stat-card";

afterEach(cleanup);

describe("DStatCard", () => {
  it("is text-first by default: no icon tile, no trend", () => {
    const { container } = render(<DStatCard label="Pendapatan" value="Rp 3.402.150" />);
    expect(screen.getByText("Pendapatan")).toBeTruthy();
    expect(screen.getByText("Rp 3.402.150")).toBeTruthy();
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("[data-tone]")?.getAttribute("data-tone")).toBe("default");
  });

  it("supports the emphasis tone", () => {
    const { container } = render(<DStatCard label="A" value="1" tone="emphasis" />);
    expect(container.firstElementChild?.className).toContain("bg-(--color-brand)");
  });

  it("renders delta as a tinted pill with a vector triangle and the direction in the accessible text", () => {
    const { rerender } = render(
      <DStatCard label="Biaya" value="10" delta={{ direction: "up", text: "12%", sentiment: "negative" }} note="dari periode lalu" />,
    );
    const pill = screen.getByText("12%").closest("[data-ds-part='delta']") as HTMLElement;
    expect(pill.className).toContain("rounded-full");
    expect(pill.querySelector("[data-delta-icon='up']")?.getAttribute("aria-hidden")).toBe("true");
    expect(pill.closest("p")?.textContent?.replace(/\s+/g, " ").trim()).toContain("naik 12% dari periode lalu");
    expect(pill.textContent).not.toContain("▲");
    expect(pill.className).toContain("--color-danger-soft)");

    rerender(<DStatCard label="Biaya" value="10" delta={{ direction: "up", text: "12%" }} />);
    expect((screen.getByText("12%").closest("[data-ds-part='delta']") as HTMLElement).className).toContain("--color-success-soft)");

    rerender(<DStatCard label="Biaya" value="10" delta={{ direction: "down", text: "5%" }} />);
    const down = screen.getByText("5%").closest("[data-ds-part='delta']") as HTMLElement;
    expect(down.querySelector("[data-delta-icon='down']")).not.toBeNull();
    expect(down.className).toContain("--color-danger-soft)");

    rerender(<DStatCard label="Biaya" value="10" delta={{ direction: "flat", text: "0%" }} note="dari periode lalu" />);
    const flat = screen.getByText("0%").closest("[data-ds-part='delta']") as HTMLElement;
    expect(flat.querySelector("[data-delta-icon='flat']")).not.toBeNull();
    expect(flat.className).toContain("--color-neutral-soft)");
    expect(flat.closest("p")?.textContent?.replace(/\s+/g, " ").trim()).toContain("tidak berubah 0% dari periode lalu");
  });

  it("uses a translucent white pill on the emphasis tone and hides the delta entirely when omitted", () => {
    const { container, rerender } = render(<DStatCard tone="emphasis" label="A" value="1" delta={{ direction: "up", text: "3%" }} />);
    expect((screen.getByText("3%").closest("[data-ds-part='delta']") as HTMLElement).className).toContain("bg-white/20");
    rerender(<DStatCard label="A" value="1" />);
    expect(container.querySelector("[data-ds-part='delta']")).toBeNull();
  });

  it("shows the mini trend only with at least two points, decorative, with guides, area and an end dot", () => {
    const { container, rerender } = render(<DStatCard label="A" value="1" trend={[3]} />);
    expect(container.querySelector("[data-ds-part='trend']")).toBeNull();
    rerender(<DStatCard label="A" value="1" trend={[1, 3, 2, 5]} />);
    const trend = container.querySelector("[data-ds-part='trend']") as HTMLElement;
    expect(trend.getAttribute("aria-hidden")).toBe("true");
    expect(trend.style.height).toBe("52px");
    expect(trend.querySelectorAll("line")).toHaveLength(2);
    expect(trend.querySelector("path[d*='C']")).not.toBeNull();
    expect(trend.querySelector("linearGradient")).not.toBeNull();
    expect(trend.querySelector("[data-ds-part='trend-dot']")).not.toBeNull();
    expect(trend.querySelector("[data-ds-part='trend-compare']")).toBeNull();
  });

  it("draws the dashed previous-period line only when trendCompare is given", () => {
    const { container, rerender } = render(<DStatCard label="A" value="1" trend={[1, 3, 2, 5]} trendCompare={[2, 2, 3, 3]} />);
    const compare = container.querySelector("[data-ds-part='trend-compare']") as SVGElement;
    expect(compare.getAttribute("stroke-dasharray")).toBeTruthy();
    rerender(<DStatCard label="A" value="1" trendCompare={[2, 2, 3, 3]} />);
    expect(container.querySelector("[data-ds-part='trend']")).toBeNull();
  });

  it("uses white versions of the trend on the emphasis card and shows an accent tile only with an icon", () => {
    const { container, rerender } = render(<DStatCard tone="emphasis" label="A" value="1" trend={[1, 3]} />);
    expect((container.querySelector("[data-ds-part='trend']") as HTMLElement).className).toContain("--color-brand-foreground");
    rerender(<DStatCard label="A" value="1" icon={<i>i</i>} />);
    expect(container.querySelector(".size-8")).toBeNull();
    rerender(<DStatCard label="A" value="1" icon={<i>i</i>} accent="mint" />);
    expect(container.querySelector(".size-8")).not.toBeNull();
  });

  it("renders a busy skeleton while loading and hides the value", () => {
    const { container } = render(<DStatCard label="Pendapatan" value="Rp 1" loading />);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    expect(screen.queryByText("Rp 1")).toBeNull();
    expect(screen.getByText("Memuat...")).toBeTruthy();
  });

  it("empty state shows the value placeholder and one short note, without delta or trend", () => {
    const { container } = render(
      <DStatCard label="Pendapatan" value="Rp 0" empty note="Belum ada transaksi di periode ini." delta={{ direction: "up", text: "9%" }} trend={[1, 2]} />,
    );
    expect(screen.getByText("Rp 0")).toBeTruthy();
    expect(screen.getByText("Belum ada transaksi di periode ini.")).toBeTruthy();
    expect(screen.queryByText("9%")).toBeNull();
    expect(container.querySelector("[data-ds-part='trend']")).toBeNull();
  });

  it("renders a single named button when onClick is set", () => {
    const onClick = vi.fn();
    render(<DStatCard label="Pendapatan" value="Rp 5" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Pendapatan: Rp 5" });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a link when href is set", () => {
    render(<DStatCard label="Stok" value="12" href="/stok" />);
    expect(screen.getByRole("link", { name: "Stok: 12" }).getAttribute("href")).toBe("/stok");
  });
});

describe("DStatCardGroup", () => {
  it("is a responsive grid and animates only when opted in", () => {
    const { container, rerender } = render(<DStatCardGroup><DStatCard label="A" value="1" /></DStatCardGroup>);
    const group = container.querySelector("[data-ds-component='stat-card-group']") as HTMLElement;
    expect(group.className).toContain("grid-cols-1");
    expect(group.className).toContain("@md:grid-cols-2");
    expect(group.className).toContain("@5xl:grid-cols-4");
    expect(group.getAttribute("data-animate")).toBeNull();
    rerender(<DStatCardGroup animate><DStatCard label="A" value="1" /></DStatCardGroup>);
    expect((container.querySelector("[data-ds-component='stat-card-group']") as HTMLElement).getAttribute("data-animate")).toBe("true");
  });
});
