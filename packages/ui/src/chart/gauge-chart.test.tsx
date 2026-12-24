import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DGaugeChart } from "./gauge-chart";

afterEach(cleanup);

const fill = (container: HTMLElement) => container.querySelector(".ds-gauge-fill");

describe("DGaugeChart", () => {
  it("exposes a meter with value, range and text so the centre text is not the only source", () => {
    render(<DGaugeChart aria-label="Penyelesaian transaksi" value={96} max={128} caption="96 / 128 selesai" />);
    const meter = screen.getByRole("meter", { name: "Penyelesaian transaksi" });
    expect(meter.getAttribute("aria-valuenow")).toBe("96");
    expect(meter.getAttribute("aria-valuemin")).toBe("0");
    expect(meter.getAttribute("aria-valuemax")).toBe("128");
    expect(meter.getAttribute("aria-valuetext")).toBe("75%, 96 / 128 selesai");
    expect(meter.querySelector("[aria-hidden='true']")).not.toBeNull();
  });

  it("defaults max to 100 and renders the centre label and caption", () => {
    render(<DGaugeChart aria-label="g" value={40} caption="cap" />);
    const meter = screen.getByRole("meter");
    expect(meter.getAttribute("aria-valuemax")).toBe("100");
    expect(meter.getAttribute("aria-valuetext")).toBe("40%, cap");
    expect(screen.getByText("40%")).toBeTruthy();
    expect(screen.getByText("cap")).toBeTruthy();
  });

  it("draws only the track at 0, never a full ring or a dot", () => {
    const { container } = render(<DGaugeChart aria-label="g" value={0} />);
    expect(container.querySelectorAll("svg path")).toHaveLength(1);
    expect(fill(container)).toBeNull();
    expect(screen.getByRole("meter").getAttribute("aria-valuenow")).toBe("0");
  });

  it("fills at 100% and clamps values above max while still reading correctly", () => {
    const full = render(<DGaugeChart aria-label="g" value={100} />);
    expect(fill(full.container)).not.toBeNull();
    full.unmount();
    const over = render(<DGaugeChart aria-label="g" value={150} max={100} />);
    const meter = screen.getByRole("meter");
    expect(meter.getAttribute("aria-valuenow")).toBe("100");
    expect(meter.getAttribute("aria-valuetext")).toBe("100%");
    expect(fill(over.container)).not.toBeNull();
  });

  it("treats negative values as 0", () => {
    const { container } = render(<DGaugeChart aria-label="g" value={-20} />);
    expect(screen.getByRole("meter").getAttribute("aria-valuenow")).toBe("0");
    expect(fill(container)).toBeNull();
  });

  it("uses token colours for the tone and a token track", () => {
    const { container } = render(<DGaugeChart aria-label="g" value={50} tone="success" />);
    expect(fill(container)?.getAttribute("stroke")).toBe("var(--color-success)");
    const track = container.querySelector("svg path");
    expect(track?.getAttribute("stroke")).toContain("var(--color-border)");
    const brand = render(<DGaugeChart aria-label="b" value={50} />);
    expect(fill(brand.container)?.getAttribute("stroke")).toBe("var(--color-brand)");
  });

  it("supports thickness, rounded caps and size", () => {
    const { container } = render(<DGaugeChart aria-label="g" value={50} thickness="regular" roundedCaps={false} size={160} />);
    const paths = container.querySelectorAll("svg path");
    expect(paths[0].getAttribute("stroke-width")).toBe("14");
    expect(paths[0].getAttribute("stroke-linecap")).toBe("butt");
    expect(screen.getByRole("meter").getAttribute("style")).toContain("width: 160px");
    expect(container.querySelector("svg")?.getAttribute("height")).toBe("80");
  });

  it("keeps the round caps inside the box", () => {
    const { container } = render(<DGaugeChart aria-label="g" value={50} />);
    expect(container.querySelector("svg")?.getAttribute("height")).toBe("121");
    expect(container.querySelectorAll("svg path")[0].getAttribute("stroke-linecap")).toBe("round");
  });

  it("fills by dash length and only transitions when animate is set", () => {
    const off = render(<DGaugeChart aria-label="g" value={75} />);
    expect(fill(off.container)?.getAttribute("style")).toContain("stroke-dasharray: 0.75 1");
    expect(fill(off.container)?.getAttribute("style")).not.toContain("transition");
    off.unmount();
    const on = render(<DGaugeChart aria-label="g" value={75} animate />);
    expect(fill(on.container)?.getAttribute("style")).toContain("stroke-dasharray: 0.75 1");
    expect(fill(on.container)?.getAttribute("style")).toContain("transition: stroke-dasharray");
  });

  it("follows value changes", () => {
    const { container, rerender } = render(<DGaugeChart aria-label="g" value={25} animate />);
    rerender(<DGaugeChart aria-label="g" value={50} animate />);
    expect(fill(container)?.getAttribute("style")).toContain("stroke-dasharray: 0.5 1");
  });

  it("renders a busy placeholder while loading", () => {
    const { container } = render(<DGaugeChart aria-label="Penyelesaian transaksi" value={50} loading />);
    const busy = container.querySelector("[aria-busy='true']");
    expect(busy).not.toBeNull();
    expect(screen.queryByRole("meter")).toBeNull();
    expect(busy?.querySelector(".motion-reduce\\:animate-none")).not.toBeNull();
  });

  it("shows the empty state when max is not positive or value is not finite", () => {
    const zero = render(<DGaugeChart aria-label="g" value={5} max={0} empty="Belum ada transaksi" />);
    expect(screen.getByRole("status").textContent).toBe("Belum ada transaksi");
    zero.unmount();
    const nan = render(<DGaugeChart aria-label="g" value={Number.NaN} />);
    expect(screen.getByRole("status").textContent).toBe("Belum ada data.");
    expect(screen.queryByRole("meter")).toBeNull();
    nan.unmount();
  });

  it("shows the percent by default (ticking with animate) and hides it with centerLabel={null}", () => {
    const plain = render(<DGaugeChart aria-label="g" value={75} />);
    expect(plain.container.textContent).toContain("75%");
    plain.unmount();
    const ticking = render(<DGaugeChart aria-label="g" value={75} animate />);
    expect(ticking.container.querySelector("[data-ds-component='number-ticker'] .sr-only")?.textContent).toBe("75%");
    ticking.unmount();
    expect(render(<DGaugeChart aria-label="g" value={75} centerLabel={null} />).container.textContent).not.toContain("75%");
  });

  it("lets valueText replace aria-valuetext when the caption is not plain text", () => {
    const { getByRole } = render(<DGaugeChart aria-label="g" value={96} max={128} caption={<b>96 / 128</b>} valueText="75%, 96 dari 128 selesai" />);
    expect(getByRole("meter").getAttribute("aria-valuetext")).toBe("75%, 96 dari 128 selesai");
  });
});
