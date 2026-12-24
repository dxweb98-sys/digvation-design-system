import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../cn";
import { useDLocalization } from "../localization";
import { DNumberTicker } from "../number-ticker";
import { gaugePath, gaugeRatio } from "./geometry";
import { toneColor, type ChartTone } from "./tones";

export interface GaugeChartProps {
  value: number;
  max?: number;
  tone?: ChartTone;
  centerLabel?: ReactNode | null;
  caption?: ReactNode;
  valueText?: string;
  thickness?: "regular" | "thick";
  roundedCaps?: boolean;
  size?: number;
  animate?: boolean;
  loading?: boolean;
  empty?: ReactNode;
  className?: string;
  "aria-label": string;
}

const THICKNESS = { regular: 14, thick: 22 } as const;
const TRACK = "color-mix(in srgb, var(--color-surface-muted) 50%, var(--color-border))";

function textOf(node: ReactNode): string | undefined {
  return typeof node === "string" || typeof node === "number" ? String(node) : undefined;
}

export function DGaugeChart({
  value,
  max = 100,
  tone = "brand",
  centerLabel,
  caption,
  valueText: valueTextProp,
  thickness = "thick",
  roundedCaps = true,
  size = 220,
  animate = false,
  loading,
  empty,
  className,
  "aria-label": ariaLabel,
}: GaugeChartProps) {
  const { t } = useDLocalization();
  const strokeWidth = THICKNESS[thickness];
  const ratio = gaugeRatio(value, max);
  const height = size / 2 + (roundedCaps ? strokeWidth / 2 : 0);
  const [drawn, setDrawn] = useState(animate ? 0 : ratio ?? 0);
  useEffect(() => setDrawn(ratio ?? 0), [ratio]);

  if (loading) {
    return (
      <div data-ds-component="gauge-chart" aria-busy="true" aria-label={ariaLabel} className={cn("flex justify-center", className)}>
        <span className="sr-only">{t("common.loading")}</span>
        <div aria-hidden="true" className="animate-pulse rounded-t-full bg-(--color-surface-muted) motion-reduce:animate-none" style={{ width: size, height: size / 2 }} />
      </div>
    );
  }

  if (ratio === null) {
    return (
      <div data-ds-component="gauge-chart" role="status" aria-label={ariaLabel} className={cn("py-8 text-center text-sm text-(--color-text-muted)", className)}>
        {empty ?? t("chart.empty")}
      </div>
    );
  }

  const percent = Math.round(ratio * 100);
  const path = gaugePath(size, strokeWidth);
  const shown = Math.min(Math.max(value, 0), max);
  const label = centerLabel === undefined ? (animate ? <DNumberTicker value={percent} duration={700} format={(n) => `${n}%`} /> : `${percent}%`) : centerLabel;
  const valueText = valueTextProp ?? [`${percent}%`, textOf(caption)].filter(Boolean).join(", ");
  const cap = roundedCaps ? "round" : "butt";
  const innerDiameter = size - strokeWidth * 2 - 8;

  return (
    <div
      data-ds-component="gauge-chart"
      role="meter"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={shown}
      aria-valuetext={valueText}
      className={cn("relative mx-auto", className)}
      style={{ width: size, height }}
    >
      <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${size} ${height}`} width={size} height={height} className="block overflow-visible">
        <path d={path} fill="none" stroke={TRACK} strokeWidth={strokeWidth} strokeLinecap={cap} />
        {animate || drawn > 0 ? (
          <path
            d={path}
            pathLength={1}
            fill="none"
            stroke={toneColor(tone, 0)}
            strokeWidth={strokeWidth}
            strokeLinecap={cap}
            className="ds-gauge-fill"
            opacity={drawn > 0 ? 1 : 0}
            style={{ strokeDasharray: `${drawn} 1`, transition: animate ? "stroke-dasharray var(--motion-duration-long) var(--motion-ease-out)" : undefined }}
          />
        ) : null}
      </svg>
      {label !== null || caption !== undefined ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 flex-col items-center gap-0.5 text-center"
          style={{ width: innerDiameter, maxWidth: innerDiameter, bottom: roundedCaps ? strokeWidth / 2 : 0 }}
        >
          {label !== null ? (
            <span className={cn("max-w-full truncate font-semibold leading-tight tabular-nums text-(--color-text)", size < 180 ? "text-xl" : "text-3xl")}>{label}</span>
          ) : null}
          {caption !== undefined ? <span className="max-w-full truncate text-xs text-(--color-text-muted)">{caption}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
