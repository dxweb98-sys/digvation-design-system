import { useCallback, useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../cn";
import { useFadeAfterLoading } from "../internal/use-fade-after-loading";
import { useDLocalization } from "../localization";
import { CheckIcon, ChevronDownIcon } from "../internal/icons";
import { DTabs, DTabsList, DTabsTrigger } from "../tabs";
import { toneColor, type ChartTone } from "./tones";

/* ------------------------------------------------------------------ */
/* DChartTooltip                                                       */
/* ------------------------------------------------------------------ */

export interface ChartTooltipRow {
  id: string;
  label: string;
  value: string;
  color: string;
}

export interface ChartTooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Heading line, e.g. the date. */
  title: ReactNode;
  rows: readonly ChartTooltipRow[];
  /** Difference line against the comparison series (arrow + text, never colour alone). */
  difference?: ReactNode;
}

/** Light tooltip card: heading, one row per series (dot, label, value) and an optional difference line. */
export function DChartTooltip({ title, rows, difference, className, ...props }: ChartTooltipProps) {
  return (
    <div
      data-ds-component="chart-tooltip"
      className={cn(
        "flex w-[196px] flex-col gap-2 rounded-lg border border-(--color-border) bg-(--color-surface) px-3.5 py-3 text-xs text-(--color-text) shadow-(--shadow-md)",
        className,
      )}
      {...props}
    >
      <div className="text-xs leading-[15px] text-(--color-text-muted)">{title}</div>
      {rows.map((row) => (
        <div key={row.id} className="flex items-center justify-between gap-2 leading-4">
          <span className="flex min-w-0 items-center gap-2 text-(--color-text-muted)">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: row.color }} />
            <span className="truncate">{row.label}</span>
          </span>
          <span className="shrink-0 text-[13px] font-medium tabular-nums">{row.value}</span>
        </div>
      ))}
      {difference ? <div className="text-xs font-medium leading-[15px]">{difference}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll area with hint (bottom fade + thin thumb)                    */
/* ------------------------------------------------------------------ */

export interface ChartScrollAreaProps {
  maxHeight: number;
  /** Accessible name; the hidden-row hint is appended while more rows are below. */
  "aria-label": string;
  rowCount: number;
  className?: string;
  children: ReactNode;
}

export function ChartScrollArea({ maxHeight, rowCount, className, children, "aria-label": ariaLabel }: ChartScrollAreaProps) {
  const { t } = useDLocalization();
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ overflow: false, atEnd: true, thumbTop: 0, thumbHeight: 0 });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const overflow = el.scrollHeight - el.clientHeight > 1;
    const atEnd = !overflow || el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
    const ratio = el.clientHeight / (el.scrollHeight || 1);
    const thumbHeight = Math.max(24, el.clientHeight * ratio);
    const maxTop = el.clientHeight - thumbHeight;
    const progress = el.scrollHeight - el.clientHeight > 0 ? el.scrollTop / (el.scrollHeight - el.clientHeight) : 0;
    setState({ overflow, atEnd, thumbTop: maxTop * progress, thumbHeight });
  }, []);

  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, rowCount, maxHeight]);

  const label = state.overflow && !state.atEnd ? `${ariaLabel} (${rowCount} ${t("chart.rows")}, ${t("chart.scrollMore")})` : ariaLabel;

  return (
    <div className={cn("relative", className)}>
      <div
        ref={ref}
        role="region"
        tabIndex={0}
        aria-label={label}
        onScroll={measure}
        style={{ maxHeight }}
        className="overflow-y-auto overscroll-contain pr-3.5 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-(--color-focus)/40 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {state.overflow ? (
        <>
          <div
            aria-hidden="true"
            data-testid="scroll-fade"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-(--color-surface) to-transparent transition-opacity duration-(--motion-duration-fast) motion-reduce:transition-none",
              state.atEnd ? "opacity-0" : "opacity-100",
            )}
          />
          <div
            aria-hidden="true"
            data-testid="scroll-thumb"
            className="pointer-events-none absolute right-0 w-1 rounded-sm bg-(--color-border)"
            style={{ top: state.thumbTop, height: state.thumbHeight }}
          />
        </>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DChartLegend                                                        */
/* ------------------------------------------------------------------ */

export interface ChartLegendItem {
  id: string;
  label: string;
  /** Pre-formatted value text. */
  value?: string;
  /** Pre-formatted percent text, e.g. "85%". */
  percent?: string;
  tone?: ChartTone;
}

export interface ChartLegendProps {
  items: readonly ChartLegendItem[];
  activeId?: string;
  onActiveChange?: (id?: string) => void;
  /** px. Rows beyond this height scroll with a visible hint. Default 96 (about 4 rows). */
  maxHeight?: number;
  "aria-label": string;
  className?: string;
}

export function DChartLegend({ items, activeId, onActiveChange, maxHeight = 96, className, "aria-label": ariaLabel }: ChartLegendProps) {
  return (
    <ChartScrollArea maxHeight={maxHeight} rowCount={items.length} aria-label={ariaLabel} className={className}>
      <ul data-ds-component="chart-legend" className="m-0 flex list-none flex-col gap-3 p-0">
        {items.map((item, index) => {
          const dim = activeId !== undefined && activeId !== item.id;
          return (
            <li
              key={item.id}
              tabIndex={onActiveChange ? 0 : undefined}
              onMouseEnter={() => onActiveChange?.(item.id)}
              onMouseLeave={() => onActiveChange?.(undefined)}
              onFocus={() => onActiveChange?.(item.id)}
              onBlur={() => onActiveChange?.(undefined)}
              className={cn(
                "flex items-center gap-2.5 rounded-md text-[13px] text-(--color-text) outline-none transition-opacity duration-(--motion-duration-fast) focus-visible:ring-2 focus-visible:ring-(--color-focus)/40 motion-reduce:transition-none",
                dim && "opacity-45",
              )}
            >
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: toneColor(item.tone, index) }} />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.value ? <span className="shrink-0 tabular-nums">{item.value}</span> : null}
              {item.percent ? <span className="w-10 shrink-0 text-right text-xs tabular-nums text-(--color-text-muted)">{item.percent}</span> : null}
            </li>
          );
        })}
      </ul>
    </ChartScrollArea>
  );
}

/* ------------------------------------------------------------------ */
/* DChartFrame                                                         */
/* ------------------------------------------------------------------ */

export type ChartCardSkeletonKind = "trend" | "composition" | "services" | "gauge" | "list" | "insight";

const SKEL = "bg-(--color-surface-muted)";
/** Slightly stronger grey for rings, dots and the share bar (board: #E7EAF0). */
const SKEL_STRONG = "bg-[color-mix(in_srgb,var(--color-surface-muted)_60%,var(--color-border))]";
/** Lighter grey for large filled blocks (board: #F5F6F8 / #F7F8FA). */
const SKEL_SOFT = "bg-[color-mix(in_srgb,var(--color-surface-muted)_55%,var(--color-surface))]";

function SkelBar({ className, strong }: { className: string; strong?: boolean }) {
  return <div className={cn(strong ? SKEL_STRONG : SKEL, className)} />;
}

/**
 * Loading placeholder with the same outer size and structure as the final card. Neutral greys only,
 * no text, one shimmer sweep (static under prefers-reduced-motion), `aria-busy` with a hidden label.
 */
export function ChartCardSkeleton({ kind, className, ...props }: { kind: ChartCardSkeletonKind } & HTMLAttributes<HTMLElement>) {
  const { t } = useDLocalization();
  const titleWidth = kind === "services" || kind === "gauge" || kind === "list" || kind === "insight" ? "w-[140px]" : "w-[160px]";
  const periodWidth = kind === "composition" ? "w-[120px]" : kind === "gauge" || kind === "list" || kind === "insight" ? "w-[100px]" : "w-[220px]";
  return (
    <section
      data-ds-component="chart-frame"
      data-skeleton={kind}
      aria-busy="true"
      className={cn(
        "ds-skel-card flex min-w-0 flex-col rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) p-5",
        kind === "composition" ? "gap-5" : "gap-4",
        className,
      )}
      {...props}
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div aria-hidden="true" className={cn("flex flex-col", kind === "composition" ? "gap-5" : "gap-4")}>
        <div className={cn("flex flex-wrap items-start justify-between gap-x-3 gap-y-2", kind !== "trend" && "border-b border-(--color-border) pb-4")}>
          <div className="flex flex-col gap-2">
            <SkelBar className={cn("h-4 rounded-md", titleWidth)} />
            <SkelBar className={cn("h-3 rounded-md", periodWidth)} />
          </div>
          {kind === "gauge" || kind === "list" || kind === "insight" ? <SkelBar className="h-4 w-[72px] rounded-lg" /> : null}
          {kind === "trend" ? (
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <SkelBar key={i} className="h-6 w-14 rounded-lg" />
              ))}
            </div>
          ) : null}
        </div>
        {kind === "trend" ? (
          <>
            <div data-ds-part="skeleton-wave" className={cn("flex h-[236px] w-full items-end rounded-xl p-6", SKEL_SOFT)}>
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="block h-[186px] w-full">
                <path d="M0 28 C10 20 18 30 28 24 S46 10 56 18 S74 30 84 14 S96 12 100 10 V40 H0Z" fill="color-mix(in srgb, var(--color-surface-muted) 60%, var(--color-border))" />
              </svg>
            </div>
            <div className="flex items-center gap-4">
              <SkelBar className="h-3.5 w-24 rounded-full" />
              <SkelBar className="h-[27px] w-[190px] rounded-lg" />
            </div>
          </>
        ) : null}
        {kind === "composition" ? (
          <>
            <div className="flex h-[172px] justify-center">
              <div
                data-ds-part="skeleton-ring"
                className="size-[172px] rounded-full border-[20px] border-[color-mix(in_srgb,var(--color-surface-muted)_60%,var(--color-border))]"
              />
            </div>
            <div className="flex flex-col gap-3.5">
              {[90, 110, 70].map((w) => (
                <div key={w} className="flex items-center gap-2.5">
                  <SkelBar strong className="size-2.5 rounded-full" />
                  <div style={{ width: w }} className={cn("h-3 rounded-md", SKEL)} />
                  <SkelBar className="ml-auto h-3 w-[70px] rounded-md" />
                </div>
              ))}
            </div>
          </>
        ) : null}
        {kind === "list" ? (
          <div className="flex flex-col gap-[18px]">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SkelBar strong className="size-9 rounded-full" />
                  <div className="flex flex-col gap-1.5">
                    <SkelBar className="h-3 w-[72px] rounded-md" />
                    <SkelBar className="h-2.5 w-[48px] rounded-md" />
                  </div>
                </div>
                <SkelBar className="h-3.5 w-16 rounded-md" />
              </div>
            ))}
          </div>
        ) : null}
        {kind === "insight" ? (
          <>
            <SkelBar className="h-3.5 w-[300px] max-w-full rounded-md" />
            <SkelBar className="h-3.5 w-[280px] max-w-full rounded-md" />
            <SkelBar className="h-3.5 w-[240px] max-w-full rounded-md" />
            <SkelBar className="h-11 w-full rounded-[10px]" />
            <div className="flex gap-2">
              <SkelBar className="h-7 w-[100px] rounded-full" />
              <SkelBar className="h-7 w-20 rounded-full" />
              <SkelBar className="h-7 w-[110px] rounded-full" />
            </div>
          </>
        ) : null}
        {kind === "gauge" ? (
          <>
            <div className="flex h-[140px] items-center justify-center">
              <div data-ds-part="skeleton-arc" className={cn("h-[110px] w-[220px] rounded-t-full", SKEL_SOFT)} />
            </div>
            <div className="flex justify-between">
              {[0, 1, 2].map((i) => (
                <SkelBar key={i} className="h-7 w-16 rounded-md" />
              ))}
            </div>
          </>
        ) : null}
        {kind === "services" ? (
          <>
            <div className={cn("h-[88px] w-full rounded-xl", SKEL_SOFT)} />
            <SkelBar strong className="h-2.5 w-full rounded-full" />
            <div className="flex flex-col gap-3.5">
              {[130, 100, 115].map((w) => (
                <div key={w} className="flex items-center gap-2.5">
                  <div style={{ width: w }} className={cn("h-3.5 rounded-full", SKEL)} />
                  <SkelBar className="ml-auto h-3.5 w-20 rounded-full" />
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
      <div aria-hidden="true" className="ds-skel-sweep motion-reduce:hidden" />
    </section>
  );
}

export type ChartGranularity = "day" | "week" | "month";
const GRANULARITIES: readonly ChartGranularity[] = ["day", "week", "month"];

export interface ChartFrameProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  /** Period text under the title, e.g. "24 Nov – 23 Des 2026". */
  period?: ReactNode;
  action?: ReactNode;
  /** Quiet text tabs in the header (Harian | Mingguan | Bulanan). Shown when `onGranularityChange` is set. */
  granularity?: ChartGranularity;
  onGranularityChange?: (value: ChartGranularity) => void;
  /** A page offers only what its data supports. Default: day, week, month. */
  granularityOptions?: readonly ChartGranularity[];
  loading?: boolean;
  /** With `loading`: render the card-shaped skeleton (same outer size and structure as the final card). */
  skeleton?: ChartCardSkeletonKind;
  /** Content shown instead of the chart when there is no data. */
  empty?: ReactNode;
  /** Second line under `empty`, e.g. what to do next. */
  emptyHint?: ReactNode;
  error?: ReactNode;
  /** Key figures under the header, e.g. a row of stats. Data state only. */
  summary?: ReactNode;
  /** Left side of the toolbar row above the chart (granularity sits on the right). Data state only. */
  legend?: ReactNode;
  /** Row under the chart with a top divider, e.g. a "view data" link. Data state only. */
  footer?: ReactNode;
  /** Hairline above the footer. Default true. */
  footerDivider?: boolean;
  /** Second line under `error`, e.g. "Periksa koneksi, lalu muat ulang." */
  errorHint?: ReactNode;
  children?: ReactNode;
}

export interface ChartKeyItem {
  label: ReactNode;
  tone?: ChartTone;
  /** Dashed sample, for a comparison line. */
  dashed?: boolean;
}
/** Inline legend row: a dot (or dashed line) and a label per item. */
export function DChartKey({ items, className }: { items: readonly ChartKeyItem[]; className?: string }) {
  return (
    <div data-ds-component="chart-key" className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-(--color-text-muted)", className)}>
      {items.map((item, i) => {
        const color = toneColor(item.tone ?? (i === 0 ? "brand" : "neutral"), i);
        return (
          <span key={i} className="inline-flex items-center gap-1.5">
            {item.dashed ? <span aria-hidden="true" className="w-4 border-t-2 border-dashed" style={{ borderColor: color }} /> : <span aria-hidden="true" className="size-2 rounded-full" style={{ background: color }} />}
            {item.label}
          </span>
        );
      })}
    </div>
  );
}

/** Empty and error area of a chart card: soft panel with a message and an optional hint line. */
function ChartStatePanel({ children, hint, role, tall }: { children: ReactNode; hint?: ReactNode; role?: "alert"; tall?: boolean }) {
  return (
    <div
      role={role}
      data-ds-part="chart-state"
      className={cn("flex flex-col items-center justify-center gap-1.5 rounded-xl bg-[color-mix(in_srgb,var(--color-surface-muted)_55%,var(--color-surface))] p-5 text-center", tall ? "min-h-[236px]" : "min-h-[200px]")}
    >
      <p className="m-0 text-sm text-(--color-text)">{children}</p>
      {hint ? <p className="m-0 text-[13px] text-(--color-text-muted)">{hint}</p> : null}
    </div>
  );
}

/** Card chrome shared by every chart: title, period, optional action and loading/empty/error slots. */
export function DChartFrame({ title, period, action, granularity, onGranularityChange, granularityOptions = GRANULARITIES, loading, skeleton, empty, emptyHint, error, errorHint, summary, legend, footer, footerDivider = true, children, className, ...props }: ChartFrameProps) {
  const { t } = useDLocalization();
  const fade = useFadeAfterLoading(loading);
  let body: ReactNode = children;
  const showExtras = !loading && !error && !empty;
  if (loading) {
    body = (
      <div aria-busy="true" className="flex flex-col gap-3">
        <span className="sr-only">{t("common.loading")}</span>
        <div aria-hidden="true" className="h-40 animate-pulse rounded-xl bg-(--color-surface-muted)" />
      </div>
    );
  } else if (error) {
    body = <ChartStatePanel role="alert" tall={skeleton === "trend"} hint={errorHint ?? (error === true ? t("chart.errorHint") : undefined)}>{error === true ? t("chart.error") : error}</ChartStatePanel>;
  } else if (empty) {
    body = <ChartStatePanel tall={skeleton === "trend"} hint={emptyHint}>{empty}</ChartStatePanel>;
  }
  if (loading && skeleton) {
    return <ChartCardSkeleton kind={skeleton} className={className} {...(props as HTMLAttributes<HTMLElement>)} />;
  }
  return (
    <section
      data-ds-component="chart-frame"
      className={cn("flex min-w-0 flex-col gap-4 rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) p-5", fade, className)}
      {...props}
    >
      <header className={cn("flex flex-wrap items-start justify-between gap-x-3 gap-y-2", (showExtras || skeleton !== "trend") && "border-b border-(--color-border) pb-4")}>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="m-0 text-base font-semibold leading-tight text-(--color-text)">{title}</h3>
          {period ? <p className="m-0 text-xs text-(--color-text-muted)">{period}</p> : null}
        </div>
        {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
      </header>
      {showExtras && summary ? <div data-ds-part="chart-summary">{summary}</div> : null}
      {showExtras && (legend || onGranularityChange) ? (
        <div data-ds-part="chart-toolbar" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">{legend}</div>
          {onGranularityChange ? (
            <DTabs value={granularity ?? granularityOptions[0]} defaultValue={granularity ?? granularityOptions[0]} onValueChange={(value) => onGranularityChange(value as ChartGranularity)}>
              <DTabsList aria-label={t("chart.granularity")} className="gap-1 rounded-none bg-transparent p-0">
                {granularityOptions.map((option) => (
                  <DTabsTrigger
                    key={option}
                    value={option}
                    className={cn("rounded-md px-3 py-[5px] text-xs font-normal shadow-none", (granularity ?? granularityOptions[0]) === option ? "bg-(--color-brand)/8 font-medium text-(--color-info-soft-text) shadow-none" : "bg-transparent hover:bg-(--color-surface-muted)")}
                  >
                    {t(`chart.granularity.${option}`)}
                  </DTabsTrigger>
                ))}
              </DTabsList>
            </DTabs>
          ) : null}
        </div>
      ) : null}
      {body}
      {showExtras && footer ? <div data-ds-part="chart-footer" className={cn("pt-3", footerDivider && "border-t border-(--color-border)")}>{footer}</div> : null}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Comparison menu (legend chip)                                       */
/* ------------------------------------------------------------------ */

export type ChartCompare = "none" | "previous_period" | "previous_year";
export const CHART_COMPARE_OPTIONS: readonly ChartCompare[] = ["none", "previous_period", "previous_year"];

/** Chip that opens a listbox ABOVE it. Keyboard: Arrow keys open and move, Enter/Space select, Escape closes. */
export function ChartCompareMenu({ value, options, onChange, labelled, placement = "top" }: { value: ChartCompare; options: readonly ChartCompare[]; onChange: (value: ChartCompare) => void; labelled?: boolean; placement?: "top" | "bottom" }) {
  const { t } = useDLocalization();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const openMenu = () => {
    setHighlight(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  };
  const choose = (next: ChartCompare) => {
    onChange(next);
    close(true);
  };

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, [open]);

  const onListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1;
    if (event.key === "ArrowDown") setHighlight((i) => Math.min(last, i + 1));
    else if (event.key === "ArrowUp") setHighlight((i) => Math.max(0, i - 1));
    else if (event.key === "Home") setHighlight(0);
    else if (event.key === "End") setHighlight(last);
    else if (event.key === "Enter" || event.key === " ") choose(options[highlight]);
    else if (event.key === "Escape") {
      event.stopPropagation();
      close(true);
    } else if (event.key === "Tab") setOpen(false);
    else return;
    if (event.key !== "Tab") event.preventDefault();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openMenu();
          }
        }}
        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) bg-(--color-surface) px-2.5 py-[5px] text-xs text-(--color-text-muted) outline-none hover:bg-(--color-surface-muted) focus-visible:ring-2 focus-visible:ring-(--color-focus)/40"
      >
        {value !== "none" ? <DashedSample /> : null}
        {labelled ? `${t("chart.compareShort")}: ` : null}{t(`chart.compare.${value}`)}
        <ChevronDownIcon size={10} className="text-(--color-text-muted)" />
      </button>
      {open ? (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={t("chart.compareWith")}
          aria-activedescendant={`${id}-opt-${options[highlight]}`}
          onKeyDown={onListKeyDown}
          className={cn("absolute left-0 z-20 m-0 flex min-w-[190px] list-none flex-col gap-0.5 rounded-xl border border-(--color-border) bg-(--color-surface) p-1 shadow-(--shadow-md) outline-none", placement === "top" ? "bottom-full mb-2" : "top-full mt-2")}
        >
          {options.map((option, index) => {
            const selected = option === value;
            return (
              <li
                key={option}
                id={`${id}-opt-${option}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setHighlight(index)}
                onClick={() => choose(option)}
                className={cn(
                  "cursor-pointer flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-[13px]",
                  selected ? "bg-(--color-brand)/8 font-medium text-(--color-info-soft-text)" : "text-(--color-text)",
                  highlight === index && !selected && "bg-(--color-surface-muted)",
                  highlight === index && "ring-1 ring-(--color-focus)/40",
                )}
              >
                {t(`chart.compare.${option}`)}
                {selected ? <CheckIcon size={12} /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function DashedSample() {
  return (
    <span aria-hidden="true" className="flex h-0.5 w-[21px] shrink-0 gap-[3px]">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-full w-[5px] rounded-[1px] bg-(--color-neutral-dot)" />
      ))}
    </span>
  );
}
