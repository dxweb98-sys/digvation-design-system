import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DBarList } from "../chart/bar-list";
import { DDonutChart } from "../chart/donut-chart";
import { DStatCard } from "../stat-card/stat-card";

afterEach(cleanup);
const ticker = (c: HTMLElement) => c.querySelector("[data-ds-component='number-ticker']");
const idr = (n: number) => `Rp ${n}`;

describe("DNumberTicker adoption", () => {
  it("DStatCard ticks a numeric value with formatValue and leaves ReactNode values alone", () => {
    const num = render(<DStatCard label="Pendapatan" value={3402150} formatValue={idr} />);
    expect(ticker(num.container)?.querySelector(".sr-only")?.textContent).toBe("Rp 3402150");
    num.unmount();
    const text = render(<DStatCard label="Pendapatan" value="Rp 3.402.150" />);
    expect(ticker(text.container)).toBeNull();
    expect(text.container.textContent).toContain("Rp 3.402.150");
  });

  it("DDonutChart ticks a numeric total only when animate is set", () => {
    const segments = [{ id: "a", label: "A", value: 10 }];
    const on = render(<DDonutChart aria-label="d" segments={segments} total={{ label: "Total", value: 10, format: idr }} animate />);
    expect(ticker(on.container)).not.toBeNull();
    on.unmount();
    const off = render(<DDonutChart aria-label="d" segments={segments} total={{ label: "Total", value: 10, format: idr }} />);
    expect(ticker(off.container)).toBeNull();
    expect(off.container.textContent).toContain("Rp 10");
  });

  it("DBarList ticks values only when animate is set and no valueLabel is given", () => {
    const items = [{ id: "a", label: "A", value: 5 }, { id: "b", label: "B", value: 3 }];
    const on = render(<DBarList aria-label="b" items={items} valueFormat={idr} animate />);
    expect(on.container.querySelectorAll("[data-ds-component='number-ticker']")).toHaveLength(2);
    on.unmount();
    const off = render(<DBarList aria-label="b" items={items} valueFormat={idr} />);
    expect(ticker(off.container)).toBeNull();
    expect(off.container.textContent).toContain("Rp 5");
  });

  it("DStatCard ticks a numeric value even without formatValue", () => {
    const { container } = render(<DStatCard label="Pesanan" value={128} />);
    expect(ticker(container)?.querySelector(".sr-only")?.textContent).toBe("128");
  });
});
