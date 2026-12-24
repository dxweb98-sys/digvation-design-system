import { useMemo, useState, type ReactNode } from "react";
import { cn } from "../cn";
import { DNumberTicker } from "../number-ticker";
import { useDLocalization } from "../localization";
import { DChartLegend } from "./chart-parts";
import { donutArcs, roundPercents } from "./geometry";
import { toneColor, type ChartTone } from "./tones";

export interface DonutSegment {
  id: string;
  label: string;
  value: number;
  tone?: ChartTone;
  /** Pre-formatted value text (compact). Defaults to the raw number. */
  valueLabel?: string;
  /** Full precise value for the accessible name. Defaults to `valueLabel`. */
  fullValueLabel?: string;
}

export interface DonutChartProps {
  segments: readonly DonutSegment[];
  /** Text inside the ring; must fit the inner diameter. */
  total?: { label: string; value: string | number; format?: (n: number) => string };
  thickness?: "regular" | "thick";
  /** Degrees of visible gap between segments. Default 3. */
  gap?: number;
  roundedCaps?: boolean;
  legend?: "right" | "bottom" | "none";
  /** Legend list height in px before it scrolls with a hint. Default 112. */
  legendMaxHeight?: number;
  activeId?: string;
  onActiveChange?: (id?: string) => void;
  /** Ring diameter in px. Default 200. */
  size?: number;
  formatPercent?: (n: number) => string;
  /** Sweep the segments in once on mount. Disabled under prefers-reduced-motion. */
  animate?: boolean;
  loading?: boolean;
  empty?: ReactNode;
  error?: ReactNode;
  className?: string;
  "aria-label": string;
}

const THICKNESS = { regular: 12, thick: 20 } as const;

export function DDonutChart({
  segments,
  total,
  thickness = "thick",
  gap = 3,
  roundedCaps = true,
  legend = "bottom",
  legendMaxHeight = 112,
  activeId: controlledActive,
  onActiveChange,
  size = 200,
  formatPercent = (n) => `${n}%`,
  animate = false,
  loading,
  empty,
  error,
  className,
  "aria-label": ariaLabel,
}: DonutChartProps) {
  const { t } = useDLocalization();
  const [internalActive, setInternalActive] = useState<string | undefined>();
  const activeId = controlledActive ?? internalActive;
  const setActive = (id?: string) => {
    if (controlledActive === undefined) setInternalActive(id);
    onActiveChange?.(id);
  };

  const strokeWidth = THICKNESS[thickness];
  const values = segments.map((s) => s.value);
  const sum = values.reduce((a, b) => a + Math.max(0, b), 0);
  const percents = useMemo(() => roundPercents(values), [values.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  const arcs = useMemo(
    () => donutArcs(values, { size, thickness: strokeWidth, gap, roundedCaps }),
    [values.join(","), size, strokeWidth, gap, roundedCaps], // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (loading || error || segments.length === 0 || !(sum > 0)) {
    return (
      <div data-ds-component="donut-chart" className={className}>
        <DChartFrameless loading={loading} error={error} empty={empty ?? t("chart.empty")} ariaLabel={ariaLabel} size={size} />
      </div>
    );
  }

  const active = segments.find((s) => s.id === activeId);
  const centre = active
    ? { label: active.label, value: active.valueLabel ?? String(active.value) }
    : total;
  const fmt = total?.format ?? String;
  const centreValue =
    typeof centre?.value !== "number" ? centre?.value : animate ? <DNumberTicker value={centre.value} format={fmt} /> : fmt(centre.value);
  const legendItems = segments.map((s, i) => ({
    id: s.id,
    label: s.label,
    value: s.valueLabel ?? String(s.value),
    percent: formatPercent(percents[i]),
    tone: s.tone ?? undefined,
  }));
  const innerDiameter = size - strokeWidth * 2 - 8;

  return (
    <div
      data-ds-component="donut-chart"
      data-animate={animate ? "true" : undefined}
      className={cn("flex gap-5", legend === "right" ? "flex-row items-center" : "flex-col items-center", className)}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg role="img" aria-label={ariaLabel} viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="block">
          <title>{ariaLabel}</title>
          {segments.map((segment, i) => {
            const arc = arcs[i];
            if (!arc) return null;
            const dim = activeId !== undefined && activeId !== segment.id;
            const text = `${segment.label}: ${segment.fullValueLabel ?? segment.valueLabel ?? segment.value}, ${formatPercent(percents[i])}`;
            return (
              <path
                key={segment.id}
                d={arc.path}
                pathLength={1}
                fill="none"
                stroke={toneColor(segment.tone, i)}
                strokeWidth={strokeWidth}
                strokeLinecap={arc.rounded ? "round" : "butt"}
                tabIndex={0}
                role="img"
                aria-label={text}
                className={cn("ds-chart-sweep cursor-pointer outline-none transition-opacity duration-(--motion-duration-fast) focus-visible:[stroke-width:24] motion-reduce:transition-none", dim && "opacity-35")}
                style={animate ? { animationDelay: `${i * 80}ms` } : undefined}
                onMouseEnter={() => setActive(segment.id)}
                onMouseLeave={() => setActive(undefined)}
                onFocus={() => setActive(segment.id)}
                onBlur={() => setActive(undefined)}
              />
            );
          })}
        </svg>
        {centre ? (
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 text-center"
            style={{ width: innerDiameter, maxWidth: innerDiameter }}
          >
            <span className="max-w-full truncate text-lg font-semibold leading-tight tabular-nums text-(--color-text)">{centreValue}</span>
            <span className="max-w-full truncate text-xs text-(--color-text-muted)">{centre.label}</span>
          </div>
        ) : null}
      </div>
      {legend !== "none" ? (
        <DChartLegend
          items={legendItems}
          activeId={activeId}
          onActiveChange={setActive}
          maxHeight={legendMaxHeight}
          aria-label={ariaLabel}
          className={legend === "bottom" ? "w-full" : "min-w-0 flex-1"}
        />
      ) : null}
    </div>
  );
}

function DChartFrameless({ loading, error, empty, ariaLabel, size }: { loading?: boolean; error?: ReactNode; empty: ReactNode; ariaLabel: string; size: number }) {
  const { t } = useDLocalization();
  if (loading) {
    return (
      <div aria-busy="true" aria-label={ariaLabel} className="flex items-center justify-center" style={{ minHeight: size }}>
        <span className="sr-only">{t("common.loading")}</span>
        <div aria-hidden="true" className="animate-pulse rounded-full border-[20px] border-(--color-surface-muted) box-border" style={{ width: size, height: size }} />
      </div>
    );
  }
  if (error) {
    return <div role="alert" className="py-8 text-center text-sm text-(--color-text-muted)">{error === true ? t("chart.error") : error}</div>;
  }
  return <div role="status" aria-label={ariaLabel} className="py-8 text-center text-sm text-(--color-text-muted)">{empty}</div>;
}

