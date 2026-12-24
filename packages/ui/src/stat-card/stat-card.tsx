import { useId, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../cn";
import { useFadeAfterLoading } from "../internal/use-fade-after-loading";
import { DNumberTicker } from "../number-ticker";
import { useDLocalization } from "../localization";
import { areaPath, monotonePath, type Point } from "../chart/geometry";
import { DeltaIcon } from "../internal/delta-icon";

export type StatCardTone = "default" | "emphasis";
export type StatAccent =
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "sky"
  | "mint"
  | "yellow"
  | "lavender"
  | "coral";
export type StatDeltaDirection = "up" | "down" | "flat";
export type StatDeltaSentiment = "positive" | "negative" | "neutral";

export interface StatCardDelta {
  direction: StatDeltaDirection;
  text: string;
  /** Decouples direction from good/bad (a cost going up is not good). Default follows direction. */
  sentiment?: StatDeltaSentiment;
}

export interface StatCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "children"> {
  label: string;
  /** Already formatted by the consumer (money/number). */
  value: ReactNode;
  formatValue?: (n: number) => string;
  tone?: StatCardTone;
  /** Optional soft colour for the icon tile. No tile is drawn unless `icon` is also set. */
  accent?: StatAccent;
  icon?: ReactNode;
  /** One line next to the delta, or under the value when there is no delta. */
  note?: string;
  delta?: StatCardDelta;
  /** Optional mini trend at the bottom of the card (same metric over the page period, 2+ points). Decorative. */
  trend?: number[];
  /** Previous-period series for the dashed comparison line. Shown only together with `trend`. */
  trendCompare?: number[];
  loading?: boolean;
  empty?: boolean;
  onClick?: () => void;
  href?: string;
  /** Anchor attributes when `href` is set. */
  target?: AnchorHTMLAttributes<HTMLAnchorElement>["target"];
  rel?: string;
}

const DEFAULT_SENTIMENT: Record<StatDeltaDirection, StatDeltaSentiment> = {
  up: "positive",
  down: "negative",
  flat: "neutral",
};

/** Delta pill: tinted capsule with the triangle (or dash) and the change. */
const SENTIMENT_PILL: Record<StatDeltaSentiment, string> = {
  positive: "bg-(--color-success-soft) text-(--color-success-soft-text)",
  negative: "bg-(--color-danger-soft) text-(--color-danger-soft-text)",
  neutral: "bg-(--color-neutral-soft) text-(--color-neutral-soft-text)",
};

const ACCENT_TILE: Record<StatAccent, string> = {
  brand: "bg-(--color-info-soft) text-(--color-info-soft-text)",
  success: "bg-(--color-success-soft) text-(--color-success-soft-text)",
  warning: "bg-(--color-warning-soft) text-(--color-warning-soft-text)",
  danger: "bg-(--color-danger-soft) text-(--color-danger-soft-text)",
  info: "bg-(--color-info-soft) text-(--color-info-soft-text)",
  neutral: "bg-(--color-neutral-soft) text-(--color-neutral-soft-text)",
  sky: "bg-(--color-accent-sky) text-(--color-text)",
  mint: "bg-(--color-accent-mint) text-(--color-text)",
  yellow: "bg-(--color-accent-yellow) text-(--color-text)",
  lavender: "bg-(--color-accent-lavender) text-(--color-text)",
  coral: "bg-(--color-accent-coral) text-(--color-text)",
};

const TREND_HEIGHT = 52;
const TREND_PAD = { x: 4, top: 10, bottom: 8 };

/**
 * Decorative mini trend: monotone line, gradient area, optional dashed previous-period line, two faint guide
 * lines, a thin vertical guide fading down from the last point and an end dot with a soft halo.
 * X is in percent units (non-scaling strokes) so it always fills the card's inner width.
 */
function MiniTrend({ values, compare, emphasis }: { values: number[]; compare?: number[]; emphasis: boolean }) {
  const gradientId = `trend-${useId().replace(/:/g, "")}`;
  const all = [...values, ...(compare ?? [])];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const inner = TREND_HEIGHT - TREND_PAD.top - TREND_PAD.bottom;
  const toPoints = (series: number[]): Point[] =>
    series.map((v, i) => ({ x: TREND_PAD.x + (i / (series.length - 1)) * (100 - TREND_PAD.x * 2), y: TREND_PAD.top + inner - ((v - min) / span) * inner }));
  const points = toPoints(values);
  const line = monotonePath(points);
  const last = points[points.length - 1];
  const comparePath = compare && compare.length >= 2 ? monotonePath(toPoints(compare)) : "";
  const baseline = TREND_HEIGHT;
  return (
    <div
      aria-hidden="true"
      data-ds-part="trend"
      className={cn("relative mt-1 w-full shrink-0", emphasis ? "text-(--color-brand-foreground)" : "text-(--color-brand)")}
      style={{ height: TREND_HEIGHT }}
    >
      <svg viewBox={`0 0 100 ${TREND_HEIGHT}`} width="100%" height={TREND_HEIGHT} preserveAspectRatio="none" className="block overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity={emphasis ? 0.3 : 0.22} />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[TREND_HEIGHT * 0.38, TREND_HEIGHT * 0.7].map((y) => (
          <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" strokeOpacity={emphasis ? 0.2 : 0.12} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={areaPath(line, points, baseline)} fill={`url(#${gradientId})`} />
        {comparePath ? (
          <path
            data-ds-part="trend-compare"
            d={comparePath}
            fill="none"
            stroke={emphasis ? "currentColor" : "var(--color-text-muted)"}
            strokeOpacity={emphasis ? 0.5 : 0.7}
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        className="absolute w-px bg-gradient-to-b from-current to-transparent opacity-40"
        style={{ left: `${last.x}%`, top: last.y, bottom: 0 }}
      />
      <span
        data-ds-part="trend-dot"
        className={cn("absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-current", emphasis ? "border-(--color-brand)" : "border-(--color-surface)")}
        style={{ left: `${last.x}%`, top: last.y, boxShadow: "0 0 0 5px color-mix(in srgb, currentColor 20%, transparent)" }}
      />
    </div>
  );
}

function Skeleton({ className }: { className: string }) {
  return <div className={cn("animate-pulse bg-(--color-surface-muted)", className)} />;
}

export function DStatCard({
  label,
  value,
  formatValue,
  tone = "default",
  accent,
  icon,
  note,
  delta,
  trend,
  trendCompare,
  loading = false,
  empty = false,
  onClick,
  href,
  target,
  rel,
  className,
  ...props
}: StatCardProps) {
  const { t } = useDLocalization();
  const emphasis = tone === "emphasis";
  const interactive = Boolean(onClick || href);
  const fade = useFadeAfterLoading(loading);
  const base = cn(
    "block w-full min-w-0 rounded-(--radius-card) p-4 text-left",
    emphasis
      ? "bg-(--color-brand) text-(--color-brand-foreground)"
      : "border border-(--color-border) bg-(--color-surface) text-(--color-text)",
    interactive &&
      "cursor-pointer outline-none transition-colors focus-visible:ring-2 focus-visible:ring-(--color-focus)/40 focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-background)",
    interactive && !emphasis && "hover:bg-(--color-surface-muted)/60",
    interactive && emphasis && "hover:bg-(--color-brand-hover)",
    fade,
    className,
  );
  const common = {
    "data-ds-component": "stat-card",
    "data-tone": tone,
    ...props,
  } as const;

  if (loading) {
    return (
      <div {...common} className={base} aria-busy="true">
        <span className="sr-only">{t("common.loading")}</span>
        <div className="flex flex-col gap-3.5" aria-hidden="true">
          <Skeleton className="h-3 w-[90px] rounded-md" />
          <Skeleton className="h-7 w-[150px] rounded-lg" />
          <Skeleton className="h-5 w-[120px] rounded-[10px]" />
        </div>
      </div>
    );
  }

  const sentiment = delta ? (delta.sentiment ?? DEFAULT_SENTIMENT[delta.direction]) : undefined;
  const showTrend = !empty && Array.isArray(trend) && trend.length >= 2;
  const muted = emphasis ? "text-(--color-brand-foreground)/85" : "text-(--color-text-muted)";
  const valueText = typeof value === "string" || typeof value === "number" ? String(value) : undefined;

  const content = (
    <div className="flex flex-col gap-3.5">
      <div className={cn("flex items-center gap-2.5 text-[13px]", muted)}>
        {icon ? (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex shrink-0 items-center justify-center",
              accent && !emphasis ? cn("size-8 rounded-lg", ACCENT_TILE[accent]) : "size-5",
            )}
          >
            {icon}
          </span>
        ) : null}
        <span className="min-w-0 break-words">{label}</span>
      </div>
      <div
        className={cn(
          "font-bold tabular-nums leading-tight",
          empty ? "text-2xl" : "text-[28px]",
          emphasis ? "text-(--color-brand-foreground)" : "text-(--color-text)",
        )}
      >
        {typeof value === "number" && formatValue ? <DNumberTicker value={value} format={formatValue} /> : value}
      </div>
      {!empty && delta ? (
        <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span
            data-ds-part="delta"
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-[3px] font-medium",
              emphasis ? "bg-white/20 text-(--color-brand-foreground)" : SENTIMENT_PILL[sentiment as StatDeltaSentiment],
            )}
          >
            <DeltaIcon direction={delta.direction} />
            <span className="sr-only">{t(`statCard.${delta.direction}`)} </span>
            {delta.text}
          </span>
          {note ? (
            <>
              {" "}
              <span className={muted}>{note}</span>
            </>
          ) : null}
        </p>
      ) : note ? (
        <div className={cn("text-xs", muted)}>{note}</div>
      ) : null}
      {showTrend ? <MiniTrend values={trend as number[]} compare={trendCompare} emphasis={emphasis} /> : null}
    </div>
  );

  const accessibleName = interactive && valueText ? `${label}: ${valueText}` : undefined;

  if (href) {
    return (
      <a {...(common as object)} href={href} target={target} rel={rel} aria-label={accessibleName} className={base}>
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      <button {...(common as object)} type="button" onClick={onClick} aria-label={accessibleName} className={base}>
        {content}
      </button>
    );
  }
  return (
    <article {...common} className={base}>
      {content}
    </article>
  );
}

export interface StatCardGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Opt-in staggered entrance on first mount. Disabled under prefers-reduced-motion. */
  animate?: boolean;
}

/**
 * Responsive grid: 1 column on phone, 2 on tablet, 4 on desktop; cards share equal height.
 * Breakpoints follow the group's own width (container query), so a group inside a narrow
 * panel never squeezes four cards side by side.
 */
export function DStatCardGroup({ animate = false, className, children, ...props }: StatCardGroupProps) {
  return (
    <div className="@container">
      <div
        data-ds-component="stat-card-group"
        data-animate={animate ? "true" : undefined}
        className={cn("ds-stat-group grid grid-cols-1 items-stretch gap-4 @md:grid-cols-2 @5xl:grid-cols-4", className)}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}
