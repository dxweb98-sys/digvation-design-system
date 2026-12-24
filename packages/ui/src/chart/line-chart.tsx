import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "../cn";
import { useDLocalization } from "../localization";
import { DeltaIcon } from "../internal/delta-icon";
import { CHART_COMPARE_OPTIONS, ChartCompareMenu, DChartKey, DChartTooltip, type ChartCompare, type ChartTooltipRow } from "./chart-parts";
import { areaPath, linearPath, monotonePath, niceTicks, type Point } from "./geometry";
import { toneColor, type ChartTone } from "./tones";

export interface ChartSeriesPoint {
  label: string;
  value: number;
}

export interface LineChartSeries {
  id: string;
  label: string;
  points: readonly ChartSeriesPoint[];
  tone?: ChartTone;
  /** Comparison series (index > 0) are dashed by default. */
  dashed?: boolean;
}

export interface LineChartDifference {
  current: number;
  previous: number;
  delta: number;
}

export interface LineChartProps {
  /** First series is primary; the second is the comparison series (previous period or previous year). */
  series: readonly LineChartSeries[];
  /** Which comparison is shown. `none` hides the dashed series, its legend sample and the tooltip difference line. Default `previous_period`. */
  compare?: ChartCompare;
  /** When set, a legend row appears under the chart: "● Periode ini  Bandingkan dengan [chip ▾]". */
  onCompareChange?: (compare: ChartCompare) => void;
  /** Page-level comparison: a static legend "● Periode ini ┄ {compareLabel}" with no menu. Ignored when `onCompareChange` is set or `compare` is `none`. */
  compareLabel?: ReactNode;
  /** Hide the built-in legend when a `DChartFrame` `legend` slot shows it above the chart. */
  hideLegend?: boolean;
  /** A page offers only what its data supports. Default: none, previous_period, previous_year. */
  compareOptions?: readonly ChartCompare[];
  /** `smooth` = monotone cubic: never overshoots, so no values are implied between points. */
  curve?: "smooth" | "linear";
  /** Gradient under the primary line. Default true. */
  area?: boolean;
  showPoints?: "hover" | "peak" | "all" | "none";
  tooltip?: "attached" | "none";
  /** Compact text for axis ticks. */
  formatValue?: (n: number) => string;
  /** Full precise text for the tooltip and accessible text. Defaults to `formatValue`. */
  formatTooltipValue?: (n: number) => string;
  /** Tooltip heading for the active point, e.g. add the weekday. Default: the point label. */
  formatTooltipTitle?: (label: string, index: number) => string;
  formatLabel?: (label: string) => string;
  /** Replaces the default "arrow + amount + higher/lower" difference line. */
  renderDifference?: (difference: LineChartDifference) => ReactNode;
  yTicks?: number;
  height?: number;
  activeIndex?: number;
  onActiveIndexChange?: (index?: number) => void;
  /** Draw the lines in once on mount. Disabled under prefers-reduced-motion. */
  animate?: boolean;
  loading?: boolean;
  empty?: ReactNode;
  error?: ReactNode;
  className?: string;
  "aria-label": string;
}

const PAD = { top: 10, right: 40, bottom: 36, left: 56 };
const TOOLTIP_WIDTH = 196;

export function DLineChart({
  series: allSeries,
  compare = "previous_period",
  onCompareChange,
  compareLabel,
  hideLegend,
  compareOptions = CHART_COMPARE_OPTIONS,
  curve = "smooth",
  area = true,
  showPoints = "hover",
  tooltip = "attached",
  formatValue = (n) => String(n),
  formatTooltipValue,
  formatTooltipTitle,
  formatLabel = (l) => l,
  renderDifference,
  yTicks = 4,
  height = 236,
  activeIndex: controlledIndex,
  onActiveIndexChange,
  animate = false,
  loading,
  empty,
  error,
  className,
  "aria-label": ariaLabel,
}: LineChartProps) {
  const { t } = useDLocalization();
  const gradientId = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(620);
  const [internalIndex, setInternalIndex] = useState<number | undefined>();
  const activeIndex = controlledIndex ?? internalIndex;
  const setActive = useCallback(
    (i?: number) => {
      if (controlledIndex === undefined) setInternalIndex(i);
      onActiveIndexChange?.(i);
    },
    [controlledIndex, onActiveIndexChange],
  );
  const fullFormat = formatTooltipValue ?? formatValue;
  const series = useMemo(() => (compare === "none" ? allSeries.slice(0, 1) : allSeries), [allSeries, compare]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const apply = () => el.clientWidth > 0 && setWidth(el.clientWidth);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, error]);

  const primary = series[0];
  const count = primary?.points.length ?? 0;
  const hasData = series.some((s) => s.points.length > 0);

  const geometry = useMemo(() => {
    const allValues = series.flatMap((s) => s.points.map((p) => p.value));
    const max = Math.max(0, ...allValues);
    const ticks = niceTicks(max, yTicks);
    const top = ticks[ticks.length - 1] || 1;
    // Left gutter grows with the widest tick label ("Rp 500 rb") so labels are never clipped.
    const widest = Math.max(...ticks.map((tick) => formatValue(tick).length));
    const left = Math.max(PAD.left, Math.round(widest * 6.8) + 14);
    const innerW = Math.max(1, width - left - PAD.right);
    const innerH = Math.max(1, height - PAD.top - PAD.bottom);
    const x = (i: number) => left + (count <= 1 ? innerW / 2 : (i / (count - 1)) * innerW);
    const y = (v: number) => PAD.top + innerH - (Math.max(0, v) / top) * innerH;
    const baseline = PAD.top + innerH;
    const toPoints = (s: LineChartSeries): Point[] => s.points.map((p, i) => ({ x: x(i), y: y(p.value) }));
    return { ticks, x, y, baseline, toPoints, innerW, left };
  }, [series, yTicks, width, height, count, formatValue]);

  if (loading) {
    return (
      <div data-ds-component="line-chart" aria-busy="true" aria-label={ariaLabel} className={className}>
        <span className="sr-only">{t("common.loading")}</span>
        <div aria-hidden="true" className="animate-pulse rounded-xl bg-(--color-surface-muted)" style={{ height }} />
      </div>
    );
  }
  if (error) {
    return <div data-ds-component="line-chart" role="alert" className={cn("py-8 text-center text-sm text-(--color-text-muted)", className)}>{error === true ? t("chart.error") : error}</div>;
  }
  if (!hasData) {
    return (
      <div data-ds-component="line-chart" role="status" aria-label={ariaLabel} className={cn("py-8 text-center text-sm text-(--color-text-muted)", className)}>
        {empty ?? t("chart.empty")}
      </div>
    );
  }

  const peakIndex = primary.points.reduce((best, p, i, arr) => (p.value > arr[best].value ? i : best), 0);
  const lines = series.map((s, si) => {
    const pts = geometry.toPoints(s);
    const d = curve === "smooth" ? monotonePath(pts) : linearPath(pts);
    return { s, si, pts, d, color: toneColor(s.tone ?? (si === 0 ? "brand" : "neutral"), si), dashed: s.dashed ?? si > 0 };
  });

  const tooltipRows = (i: number): ChartTooltipRow[] =>
    lines
      .filter((l) => l.s.points[i])
      .map((l) => ({ id: l.s.id, label: l.s.label, value: fullFormat(l.s.points[i].value), color: l.color }));

  const difference = (i: number): ReactNode => {
    const cmp = series[1];
    if (!cmp || !cmp.points[i] || !primary.points[i]) return undefined;
    const current = primary.points[i].value;
    const previous = cmp.points[i].value;
    const delta = current - previous;
    if (renderDifference) return renderDifference({ current, previous, delta });
    if (delta === 0) return <span className="inline-flex items-center gap-1.5 text-(--color-text-muted)"><DeltaIcon direction="flat" />{t("chart.same")}</span>;
    const up = delta > 0;
    return (
      <span className={cn("inline-flex items-center gap-1.5", up ? "text-(--color-success-soft-text)" : "text-(--color-danger-soft-text)")}>
        <DeltaIcon direction={up ? "up" : "down"} />
        {fullFormat(Math.abs(delta))} {up ? t("chart.higher") : t("chart.lower")}
      </span>
    );
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / (rect.width || 1)) * width;
    const ratio = (px - geometry.left) / geometry.innerW;
    const i = Math.round(Math.min(1, Math.max(0, ratio)) * (count - 1));
    if (i !== activeIndex) setActive(i);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = count - 1;
    const cur = activeIndex ?? -1;
    let next: number | undefined;
    if (e.key === "ArrowRight") next = Math.min(last, cur + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, cur < 0 ? 0 : cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else if (e.key === "Escape") {
      setActive(undefined);
      return;
    } else return;
    e.preventDefault();
    setActive(next);
  };

  const activeX = activeIndex !== undefined ? geometry.x(activeIndex) : undefined;
  const tooltipLeft = activeX === undefined ? 0 : activeX + 12 + TOOLTIP_WIDTH > width ? activeX - 12 - TOOLTIP_WIDTH : activeX + 12;
  const announce =
    activeIndex !== undefined
      ? `${primary.points[activeIndex]?.label ?? ""}. ${tooltipRows(activeIndex).map((r) => `${r.label} ${r.value}`).join(", ")}`
      : "";
  const xLabelEvery = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(geometry.innerW / 64))));

  return (
    <div className={cn("w-full", className)}>
    <div
      ref={wrapRef}
      data-ds-component="line-chart"
      data-animate={animate ? "true" : undefined}
      className="relative w-full outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus)/40"
      style={{ height }}
      role="group"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(undefined)}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block overflow-visible" aria-hidden="true" onPointerMove={move} onPointerLeave={() => setActive(undefined)}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--color-brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {geometry.ticks.map((tick) => (
          <g key={tick}>
            <line x1={geometry.left} x2={width - PAD.right} y1={geometry.y(tick)} y2={geometry.y(tick)} stroke="var(--color-border)" strokeOpacity={tick === 0 ? 1 : 0.5} />
            <text x={geometry.left - 12} y={geometry.y(tick) + 4} textAnchor="end" fontSize={12} fill="var(--color-text-muted)">
              {formatValue(tick)}
            </text>
          </g>
        ))}
        {primary.points.map((p, i) =>
          i % xLabelEvery === 0 || i === activeIndex ? (
            <text key={i} x={geometry.x(i)} y={geometry.baseline + 23} textAnchor="middle" fontSize={12} fill={i === activeIndex ? "var(--color-text)" : "var(--color-text-muted)"}>
              {formatLabel(p.label)}
            </text>
          ) : null,
        )}
        {area && lines[0] ? <path d={areaPath(lines[0].d, lines[0].pts, geometry.baseline)} fill={`url(#${gradientId})`} className="ds-chart-fade" /> : null}
        {[...lines].reverse().map((l) => (
          <path
            key={l.s.id}
            d={l.d}
            pathLength={l.dashed ? undefined : 1}
            fill="none"
            stroke={l.si === 0 ? l.color : "color-mix(in srgb, var(--color-text-muted) 55%, var(--color-surface))"}
            strokeWidth={l.si === 0 ? 3 : 2}
            strokeDasharray={l.dashed ? "5 5" : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={l.dashed ? undefined : "ds-chart-draw"}
          />
        ))}
        {activeX !== undefined ? <line x1={activeX} x2={activeX} y1={PAD.top} y2={geometry.baseline} stroke="var(--color-brand)" strokeOpacity={0.5} strokeDasharray="3 3" /> : null}
        {lines.map((l) =>
          l.pts.map((p, i) => {
            const isActive = i === activeIndex;
            const show = isActive || showPoints === "all" || (showPoints === "peak" && l.si === 0 && i === peakIndex);
            if (!show) return null;
            return <circle key={`${l.s.id}-${i}`} cx={p.x} cy={p.y} r={isActive ? 7 : 4} fill={l.color} stroke="var(--color-surface)" strokeWidth={isActive ? 3 : 2} style={isActive ? { filter: "drop-shadow(0 0 6px color-mix(in srgb, var(--color-brand) 35%, transparent))" } : undefined} />;
          }),
        )}
        <rect x={geometry.left} y={PAD.top} width={geometry.innerW} height={geometry.baseline - PAD.top} fill="transparent" />
      </svg>
      {tooltip === "attached" && activeIndex !== undefined && primary.points[activeIndex] ? (
        <DChartTooltip
          className="pointer-events-none absolute z-10"
          style={{ left: tooltipLeft, top: Math.max(0, geometry.y(primary.points[activeIndex].value) - 56) }}
          title={formatTooltipTitle ? formatTooltipTitle(primary.points[activeIndex].label, activeIndex) : primary.points[activeIndex].label}
          rows={tooltipRows(activeIndex)}
          difference={difference(activeIndex)}
        />
      ) : null}
      <div aria-live="polite" className="sr-only">{announce}</div>
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col" />
            {series.map((s) => (
              <th key={s.id} scope="col">{s.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {primary.points.map((p, i) => (
            <tr key={i}>
              <th scope="row">{p.label}</th>
              {series.map((s) => (
                <td key={s.id}>{s.points[i] ? fullFormat(s.points[i].value) : ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {onCompareChange && !hideLegend ? (
      <div data-ds-component="line-chart-legend" className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-(--color-text-muted)">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-full" style={{ background: lines[0]?.color }} />
          {primary.label}
        </span>
        <span className="inline-flex items-center gap-2">
          {t("chart.compareWith")}
          <ChartCompareMenu value={compare} options={compareOptions} onChange={onCompareChange} />
        </span>
      </div>
    ) : compareLabel && compare !== "none" && !hideLegend ? (
      <DChartKey
        className="mt-3"
        items={[
          { label: primary.label, tone: series[0]?.tone },
          { label: compareLabel, tone: series[1]?.tone, dashed: true },
        ]}
      />
    ) : null}
    </div>
  );
}
