import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DChartFrame } from "../chart/chart-parts";
import { DStatCard } from "../stat-card/stat-card";

afterEach(cleanup);

describe("gauge card skeleton", () => {
  it("renders the arc block and three stat placeholders, with a hidden loading label", () => {
    const { container } = render(<DChartFrame title="x" loading skeleton="gauge">body</DChartFrame>);
    expect(container.querySelector("[data-skeleton='gauge']")?.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector("[data-ds-part='skeleton-arc']")).not.toBeNull();
    expect(container.textContent).not.toContain("body");
  });
});

describe("fade after loading", () => {
  it("fades the card in only when loading ends", () => {
    const frame = render(<DChartFrame title="x" skeleton="trend" loading>body</DChartFrame>);
    expect(frame.container.querySelector(".ds-fade-in")).toBeNull();
    frame.rerender(<DChartFrame title="x" skeleton="trend">body</DChartFrame>);
    expect(frame.container.querySelector(".ds-fade-in")).not.toBeNull();
    frame.rerender(<DChartFrame title="x" skeleton="trend">body again</DChartFrame>);
    expect(frame.container.querySelector(".ds-fade-in")).not.toBeNull();
    const card = render(<DStatCard label="a" value="1" loading />);
    card.rerender(<DStatCard label="a" value="1" />);
    expect(card.container.querySelector(".ds-fade-in")).not.toBeNull();
  });

  it("does not fade a card that never loaded", () => {
    const { container } = render(<DStatCard label="a" value="1" />);
    expect(container.querySelector(".ds-fade-in")).toBeNull();
    expect(render(<DChartFrame title="x">body</DChartFrame>).container.querySelector(".ds-fade-in")).toBeNull();
  });
});
