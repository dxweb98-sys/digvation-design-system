import { describe, expect, it } from "vitest";
import { donutArcs, gaugePath, gaugeRatio, monotonePath, niceTicks, roundPercents } from "./geometry";

describe("roundPercents", () => {
  it("always sums to 100 (largest remainder)", () => {
    expect(roundPercents([1, 1, 1]).reduce((a, b) => a + b, 0)).toBe(100);
    expect(roundPercents([33.3, 33.3, 33.4, 0]).reduce((a, b) => a + b, 0)).toBe(100);
    expect(roundPercents([2902600, 400000, 99550])).toEqual([85, 12, 3]);
  });
  it("returns zeros for a zero total", () => {
    expect(roundPercents([0, 0])).toEqual([0, 0]);
  });
});

describe("niceTicks", () => {
  it("starts at zero and covers the max", () => {
    const ticks = niceTicks(1240000, 4);
    expect(ticks[0]).toBe(0);
    expect(ticks).toHaveLength(4);
    expect(ticks[3]).toBeGreaterThanOrEqual(1240000);
  });
  it("handles an all-zero series", () => {
    expect(niceTicks(0, 4)).toHaveLength(4);
  });
});

describe("monotonePath", () => {
  const ys = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  it("never overshoots the data range (control points stay within neighbours)", () => {
    const pts = [
      { x: 0, y: 100 },
      { x: 10, y: 20 },
      { x: 20, y: 20 },
      { x: 30, y: 80 },
    ];
    const d = monotonePath(pts);
    const nums = ys(d);
    // M x y then repeating C x1 y1 x2 y2 x y
    for (let i = 2; i < nums.length; i += 2) {
      expect(nums[i + 1] ?? 20).toBeGreaterThanOrEqual(19.999);
      expect(nums[i + 1] ?? 20).toBeLessThanOrEqual(100.001);
    }
    expect(d.startsWith("M0,100C")).toBe(true);
  });
  it("keeps flat runs flat (zero days stay real points)", () => {
    const d = monotonePath([{ x: 0, y: 50 }, { x: 10, y: 50 }, { x: 20, y: 50 }]);
    expect(ys(d).filter((_, i) => i % 2 === 1).every((v) => v === 50)).toBe(true);
  });
});

describe("donutArcs", () => {
  const opts = { size: 200, thickness: 20, gap: 3, roundedCaps: true };
  it("gives zero-value segments no arc and keeps the visible gap with round caps", () => {
    const arcs = donutArcs([85, 12, 3, 0], opts);
    expect(arcs[3]).toBeNull();
    const a = arcs[0]!;
    const b = arcs[1]!;
    const capDeg = ((10 / 90) * 180) / Math.PI;
    expect(b.startAngle - a.endAngle).toBeCloseTo(3 + capDeg * 2, 3);
  });
  it("falls back to butt caps for slices too small for a round cap so neighbours never overlap", () => {
    const arcs = donutArcs([85, 12, 1, 1, 1], opts);
    expect(arcs[0]!.rounded).toBe(true);
    expect(arcs[2]!.rounded).toBe(false);
    for (let i = 1; i < arcs.length - 1; i += 1) {
      expect(arcs[i + 1]!.startAngle).toBeGreaterThanOrEqual(arcs[i]!.endAngle);
    }
  });
  it("draws a single full ring for one segment and nothing for a zero total", () => {
    const [full] = donutArcs([5], opts);
    expect(full?.endAngle).toBe(360);
    expect(donutArcs([0, 0], opts)).toEqual([null, null]);
  });
});

describe("gaugeRatio", () => {
  it("is value / max clamped to 0..1", () => {
    expect(gaugeRatio(96, 128)).toBe(0.75);
    expect(gaugeRatio(0, 100)).toBe(0);
    expect(gaugeRatio(100, 100)).toBe(1);
    expect(gaugeRatio(150, 100)).toBe(1);
    expect(gaugeRatio(-5, 100)).toBe(0);
  });
  it("returns null when the gauge cannot be drawn", () => {
    expect(gaugeRatio(10, 0)).toBeNull();
    expect(gaugeRatio(10, -1)).toBeNull();
    expect(gaugeRatio(Number.NaN, 100)).toBeNull();
    expect(gaugeRatio(Number.POSITIVE_INFINITY, 100)).toBeNull();
    expect(gaugeRatio(10, Number.NaN)).toBeNull();
  });
});

describe("gaugePath", () => {
  it("is a 180 degree arc whose stroke stays inside the outer diameter", () => {
    expect(gaugePath(220, 22)).toBe("M 11 110 A 99 99 0 0 1 209 110");
  });
});
