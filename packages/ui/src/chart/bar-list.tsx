import { useMemo, type CSSProperties, type ReactNode } from "react";
import { cn } from "../cn";
import { DNumberTicker } from "../number-ticker";
import { DeltaIcon, type DeltaDirection } from "../internal/delta-icon";
import { useDLocalization } from "../localization";
import { ChartScrollArea } from "./chart-parts";
import { roundPercents } from "./geometry";
import { toneColor, type ChartTone } from "./tones";

export interface BarListDelta {
  direction: DeltaDirection;
  /** Pre-formatted change, e.g. "18%". */
  text: string;
  /** Defaults to up = positive, down = negative, flat = neutral. */
  sentiment?: "positive" | "negative" | "neutral";
}

export interface BarListItem {
  id: string;
  label: string;
  value: number;
  /** Pre-formatted compact value text; overrides `valueFormat`. */
  valueLabel?: string;
  /** Count text next to the name, e.g. "4 kali". */
  secondaryLabel?: string;
  /** Colour in the share bar and the list dot. Defaults to the donut accent sequence by rank. */
  tone?: ChartTone;
  /** Change versus the previous period. Only shown for rank 1; hidden when not provided. */
  delta?: BarListDelta;
}

export interface BarListProps {
  items: readonly BarListItem[];
  sort?: "desc" | "none";
  limit?: number;
  /** px. Ranks 2+ beyond this height scroll with a hint (bottom fade + thin thumb). */
  maxHeight?: number;
  valueFormat?: (n: number) => string;
  /** Label of the highlight block. Default "Terlaris". */
  highlightLabel?: string;
  /** Grow the share bar in once on mount. Disabled under prefers-reduced-motion. */
  animate?: boolean;
  loading?: boolean;
  empty?: ReactNode;
  error?: ReactNode;
  className?: string;
  "aria-label": string;
}

const SENTIMENT_CLASS = {
  positive: "text-(--color-success-soft-text)",
  negative: "text-(--color-danger-soft-text)",
  neutral: "text-(--color-text-muted)",
} as const;
const DEFAULT_SENTIMENT = { up: "positive", down: "negative", flat: "neutral" } as const;

/** Top-N ranking: highlight block for rank 1, one stacked share bar, then a compact list for ranks 2+. */
export function DBarList({
  items,
  sort = "desc",
  limit,
  maxHeight = 208,
  valueFormat = (n) => String(n),
  highlightLabel,
  animate = false,
  loading,
  empty,
  error,
  className,
  "aria-label": ariaLabel,
}: BarListProps) {
  const { t } = useDLocalization();
  const rows = useMemo(() => {
    const sorted = sort === "desc" ? [...items].sort((a, b) => b.value - a.value) : [...items];
    return limit ? sorted.slice(0, limit) : sorted;
  }, [items, sort, limit]);
  const percents = useMemo(() => roundPercents(rows.map((row) => row.value)), [rows]);

  if (loading) {
    return (
      <div data-ds-component="bar-list" aria-busy="true" aria-label={ariaLabel} className={cn("flex flex-col gap-4", className)}>
        <span className="sr-only">{t("common.loading")}</span>
        <div aria-hidden="true" className="h-16 animate-pulse rounded-xl bg-(--color-surface-muted)" />
        <div aria-hidden="true" className="h-2 animate-pulse rounded-full bg-(--color-surface-muted)" />
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className="h-4 animate-pulse rounded-md bg-(--color-surface-muted)" />
        ))}
      </div>
    );
  }
  if (error) {
    return <div data-ds-component="bar-list" role="alert" className={cn("py-8 text-center text-sm text-(--color-text-muted)", className)}>{error === true ? t("chart.error") : error}</div>;
  }
  if (rows.length === 0) {
    return (
      <div data-ds-component="bar-list" role="status" aria-label={ariaLabel} className={cn("py-8 text-center text-sm text-(--color-text-muted)", className)}>
        {empty ?? t("chart.empty")}
      </div>
    );
  }

  const [first, ...rest] = rows;
  const total = rows.reduce((sum, row) => sum + Math.max(0, row.value), 0);
  const delta = first.delta;
  const deltaSentiment = delta ? (delta.sentiment ?? DEFAULT_SENTIMENT[delta.direction]) : undefined;

  return (
    <div data-ds-component="bar-list" data-animate={animate ? "true" : undefined} role="group" aria-label={ariaLabel} className={cn("flex flex-col gap-4", className)}>
      <div data-ds-part="highlight" className="flex items-start justify-between gap-3 rounded-xl bg-(--color-brand)/8 p-4">
        <div className="min-w-0">
          <p className="m-0 text-xs font-medium text-(--color-info-soft-text)">{highlightLabel ?? t("chart.topLabel")}</p>
          <p className="m-0 mt-1 truncate text-lg font-semibold leading-snug text-(--color-text)">{first.label}</p>
          <p className="m-0 mt-1 text-xs text-(--color-text-muted)">
            {first.secondaryLabel ? `${first.secondaryLabel} · ` : ""}
            {percents[0]}% {t("chart.ofTotal")}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="m-0 text-xl font-semibold tabular-nums leading-snug text-(--color-text)">{first.valueLabel ?? (animate ? <DNumberTicker value={first.value} format={valueFormat} /> : valueFormat(first.value))}</p>
          {delta ? (
            <p data-ds-part="delta" className={cn("m-0 mt-1 inline-flex items-center gap-1 text-xs font-medium", SENTIMENT_CLASS[deltaSentiment as keyof typeof SENTIMENT_CLASS])}>
              <DeltaIcon direction={delta.direction} />
              <span className="sr-only">{t(`statCard.${delta.direction}`)} </span>
              {delta.text}
              <span className="sr-only"> {t("chart.fromPreviousPeriod")}</span>
            </p>
          ) : null}
        </div>
      </div>

      {total > 0 ? (
        <div aria-hidden="true" data-ds-part="share-bar" className="ds-chart-grow flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {rows.map((row, index) =>
            row.value > 0 ? <span key={row.id} className="block h-full rounded-full" style={{ flex: `${row.value} 1 0%`, background: toneColor(row.tone, index) }} /> : null,
          )}
        </div>
      ) : null}

      {rest.length > 0 ? (
        <ChartScrollArea className="pt-3.5" maxHeight={maxHeight} rowCount={rest.length} aria-label={`${ariaLabel} (2–${rows.length})`}>
          <ol start={2} className="m-0 flex list-none flex-col gap-3.5 p-0">
            {rest.map((row, offset) => {
              const index = offset + 1;
              return (
                <li key={row.id} style={animate ? ({ "--i": offset } as CSSProperties) : undefined} className={cn(animate && "ds-row-in", "grid grid-cols-[0.875rem_0.5rem_minmax(0,1fr)_4.75rem_1.875rem] items-center gap-x-2 text-sm")}>
                  <span className="text-xs tabular-nums text-(--color-neutral-dot)">{index + 1}</span>
                  <span aria-hidden="true" className="size-2 rounded-full" style={{ background: toneColor(row.tone, index) }} />
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="min-w-0 truncate text-(--color-text)">{row.label}</span>
                    {row.secondaryLabel ? <span className="shrink-0 text-xs text-(--color-text-muted)">{row.secondaryLabel}</span> : null}
                  </span>
                  <span className="mr-0.5 text-right tabular-nums text-(--color-text)">{row.valueLabel ?? (animate ? <DNumberTicker value={row.value} format={valueFormat} /> : valueFormat(row.value))}</span>
                  <span className="text-right text-xs tabular-nums text-(--color-text-muted)">{percents[index]}%</span>
                </li>
              );
            })}
          </ol>
        </ChartScrollArea>
      ) : null}
    </div>
  );
}
