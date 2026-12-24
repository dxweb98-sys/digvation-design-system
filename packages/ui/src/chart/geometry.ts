export interface Point {
  x: number;
  y: number;
}

/**
 * Monotone cubic (Fritsch-Carlson) path through the points. The curve never
 * overshoots the data, so no values are implied between points.
 */
export function monotonePath(points: readonly Point[]): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M${points[0].x},${points[0].y}`;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    dx.push(points[i + 1].x - points[i].x);
    slope.push(dx[i] === 0 ? 0 : (points[i + 1].y - points[i].y) / dx[i]);
  }
  const tangent: number[] = new Array(n).fill(0);
  tangent[0] = slope[0];
  tangent[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i += 1) {
    tangent[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  }
  for (let i = 0; i < n - 1; i += 1) {
    if (slope[i] === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = tangent[i] / slope[i];
    const b = tangent[i + 1] / slope[i];
    const h = Math.hypot(a, b);
    if (h > 3) {
      const t = 3 / h;
      tangent[i] = t * a * slope[i];
      tangent[i + 1] = t * b * slope[i];
    }
  }
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < n - 1; i += 1) {
    const w = dx[i] / 3;
    d += `C${points[i].x + w},${points[i].y + tangent[i] * w},${points[i + 1].x - w},${points[i + 1].y - tangent[i + 1] * w},${points[i + 1].x},${points[i + 1].y}`;
  }
  return d;
}

export function linearPath(points: readonly Point[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join("");
}

/** Closes a line path down to the baseline for the area fill. */
export function areaPath(linePath: string, points: readonly Point[], baselineY: number): string {
  if (points.length === 0) return "";
  const last = points[points.length - 1];
  const first = points[0];
  return `${linePath}L${last.x},${baselineY}L${first.x},${baselineY}Z`;
}

/** Evenly spaced "nice" ticks from 0 up to at least `max`, `count` labels including 0. */
export function niceTicks(max: number, count = 4): number[] {
  const intervals = Math.max(1, count - 1);
  if (!(max > 0)) return Array.from({ length: count }, (_, i) => i);
  const rough = max / intervals;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const norm = rough / pow;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * pow;
  return Array.from({ length: intervals + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}

/** Percentages rounded with the largest-remainder method so they always sum to 100. */
export function roundPercents(values: readonly number[]): number[] {
  const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
  if (!(total > 0)) return values.map(() => 0);
  const raw = values.map((v) => (Math.max(0, v) / total) * 100);
  const floors = raw.map(Math.floor);
  let remainder = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, frac: r - floors[i] })).sort((a, b) => b.frac - a.frac);
  for (const { i } of order) {
    if (remainder <= 0) break;
    if (raw[i] > 0) {
      floors[i] += 1;
      remainder -= 1;
    }
  }
  return floors;
}

export interface DonutArc {
  index: number;
  fraction: number;
  /** Degrees clockwise from 12 o'clock. */
  startAngle: number;
  endAngle: number;
  path: string;
  /** False for slices too small for a round cap; draw those with butt caps. */
  rounded: boolean;
}

function polar(cx: number, cy: number, r: number, deg: number): Point {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: Number((cx + r * Math.cos(rad)).toFixed(3)), y: Number((cy + r * Math.sin(rad)).toFixed(3)) };
}

/**
 * Arc geometry for a thick segmented ring. Strokes use round caps, so every
 * arc is shortened by the cap angle on both ends to keep the visible gap equal
 * to `gap` degrees. Zero-value segments get no arc (`null`).
 */
export function donutArcs(
  values: readonly number[],
  { size, thickness, gap, roundedCaps }: { size: number; thickness: number; gap: number; roundedCaps: boolean },
): (DonutArc | null)[] {
  const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
  const radius = (size - thickness) / 2;
  const center = size / 2;
  const visible = values.filter((v) => v > 0).length;
  const capDeg = roundedCaps ? ((thickness / 2) / radius) * (180 / Math.PI) : 0;
  const gapDeg = visible > 1 ? gap + capDeg * 2 : 0;
  let cursor = 0;
  return values.map((value, index) => {
    if (!(value > 0) || !(total > 0)) return null;
    const fraction = value / total;
    const sweep = fraction * 360;
    const start = cursor;
    cursor += sweep;
    let rounded = roundedCaps;
    let a0 = start + gapDeg / 2;
    let a1 = start + sweep - gapDeg / 2;
    if (roundedCaps && a1 - a0 < capDeg * 2 + 2) {
      // Too small for a round cap without bleeding into its neighbours: use a butt-capped sliver.
      rounded = false;
      a0 = start + gap / 2;
      a1 = start + sweep - gap / 2;
    }
    if (a1 - a0 < 1) {
      const mid = start + sweep / 2;
      a0 = mid - 0.5;
      a1 = mid + 0.5;
    }
    const full = visible === 1;
    if (full) {
      const p0 = polar(center, center, radius, 0);
      const p1 = polar(center, center, radius, 180);
      return {
        index,
        fraction,
        startAngle: 0,
        endAngle: 360,
        rounded: roundedCaps,
        path: `M${p0.x},${p0.y}A${radius},${radius} 0 1 1 ${p1.x},${p1.y}A${radius},${radius} 0 1 1 ${p0.x},${p0.y}`,
      };
    }
    const p0 = polar(center, center, radius, a0);
    const p1 = polar(center, center, radius, a1);
    const large = a1 - a0 > 180 ? 1 : 0;
    return {
      index,
      fraction,
      startAngle: a0,
      endAngle: a1,
      rounded,
      path: `M${p0.x},${p0.y}A${radius},${radius} 0 ${large} 1 ${p1.x},${p1.y}`,
    };
  });
}

export function gaugeRatio(value: number, max: number): number | null {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return null;
  return Math.min(1, Math.max(0, value / max));
}

export function gaugePath(size: number, thickness: number): string {
  const r = (size - thickness) / 2;
  return `M ${thickness / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - thickness / 2} ${size / 2}`;
}
