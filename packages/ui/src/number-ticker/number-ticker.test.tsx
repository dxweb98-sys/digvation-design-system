import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DNumberTicker } from "./number-ticker";

const visible = (c: HTMLElement) => c.querySelector("[aria-hidden='true']")?.textContent;
const hidden = (c: HTMLElement) => c.querySelector(".sr-only")?.textContent;
const run = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("DNumberTicker", () => {
  it("counts up on mount and ends on the exact value, while assistive tech always reads the final value", () => {
    const { container } = render(<DNumberTicker value={1000} duration={500} />);
    expect(hidden(container)).toBe("1000");
    expect(Number(visible(container))).toBeLessThan(1000);
    run(250);
    const mid = Number(visible(container));
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1000);
    run(400);
    expect(visible(container)).toBe("1000");
  });

  it("animates from the displayed number on update and retargets mid-flight", () => {
    const { container, rerender } = render(<DNumberTicker value={100} duration={500} />);
    run(600);
    rerender(<DNumberTicker value={200} duration={500} />);
    run(100);
    const mid = Number(visible(container));
    expect(mid).toBeGreaterThan(100);
    expect(mid).toBeLessThan(200);
    rerender(<DNumberTicker value={50} duration={500} />);
    run(600);
    expect(visible(container)).toBe("50");
  });

  it("uses the formatter and can start at the value", () => {
    const { container } = render(<DNumberTicker value={1500} animateOnMount={false} format={(n) => `Rp ${n}`} />);
    expect(visible(container)).toBe("Rp 1500");
    expect(hidden(container)).toBe("Rp 1500");
  });

  it("shows the final value immediately under prefers-reduced-motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<DNumberTicker value={75} />);
    run(0);
    expect(visible(container)).toBe("75");
  });

  it("does not leave frames running after unmount", () => {
    const { unmount } = render(<DNumberTicker value={10} />);
    unmount();
    expect(() => run(1000)).not.toThrow();
  });
});
