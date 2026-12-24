import { useCallback, useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../cn";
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
      <div className="text-xs text-(--color-text-muted)">{title}</div>
      {rows.map((row) => (
        <div key={row.id} className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2 text-(--color-text-muted)">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: row.color }} />
            <span className="truncate">{row.label}</span>
          </span>
          <span className="shrink-0 text-[13px] font-medium tabular-nums">{row.value}</span>
        </div>
      ))}
      {difference ? <div className="text-xs font-medium">{difference}</div> : null}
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
              "pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-(--color-surface) to-transparent transition-opacity duration-150 motion-reduce:transition-none",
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
  /** px. Rows beyond this height scroll with a visible hint. Default 112 (about 4 rows). */
  maxHeight?: number;
  "aria-label": string;
  className?: string;
}

export function DChartLegend({ items, activeId, onActiveChange, maxHeight = 112, className, "aria-label": ariaLabel }: ChartLegendProps) {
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
                "flex items-center gap-2.5 rounded-md text-[13px] text-(--color-text) outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-(--color-focus)/40 motion-reduce:transition-none",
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

export type ChartCardSkeletonKind = "trend" | "composition" | "services";

const SKEL = "bg-(--color-surface-muted)";

function SkelBar({ className }: { className: string }) {
  return <div className={cn(SKEL, className)} />;
}

/**
 * Loading placeholder with the same outer size and structure as the final card. Neutral greys only,
 * no text, one shimmer sweep (static under prefers-reduced-motion), `aria-busy` with a hidden label.
 */
export function ChartCardSkeleton({ kind, className, ...props }: { kind: ChartCardSkeletonKind } & HTMLAttributes<HTMLElement>) {
  const { t } = useDLocalization();
  return (
    <section
      data-ds-component="chart-frame"
      data-skeleton={kind}
      aria-busy="true"
      className={cn("ds-skel-card flex min-w-0 flex-col gap-4 rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) p-5", className)}
      {...props}
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="flex flex-col gap-2">
            <SkelBar className="h-4 w-36 rounded-md" />
            <SkelBar className="h-3 w-48 rounded-md" />
          </div>
          {kind === "trend" ? (
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <SkelBar key={i} className="h-6 w-16 rounded-lg" />
              ))}
            </div>
          ) : null}
        </div>
        {kind === "trend" ? (
          <>
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="block h-[236px] w-full" data-ds-part="skeleton-wave">
              <path d="M0 28 C10 20 18 30 28 24 S46 10 56 18 S74 30 84 14 S96 12 100 10 V40 H0Z" fill="var(--color-surface-muted)" />
            </svg>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex items-center gap-2">
                <SkelBar className="size-2.5 rounded-full" />
                <SkelBar className="h-3 w-16 rounded-md" />
              </div>
              <SkelBar className="h-3 w-28 rounded-md" />
              <SkelBar className="h-7 w-32 rounded-lg" />
            </div>
          </>
        ) : null}
        {kind === "composition" ? (
          <>
            <div className="mx-auto size-[200px] rounded-full border-[20px] border-(--color-surface-muted)" data-ds-part="skeleton-ring" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-2.5">
                <SkelBar className="size-2.5 rounded-full" />
                <SkelBar className="h-3 flex-1 rounded-md" />
                <SkelBar className="h-3 w-16 rounded-md" />
                <SkelBar className="h-3 w-9 rounded-md" />
              </div>
            ))}
          </>
        ) : null}
        {kind === "services" ? (
          <>
            <SkelBar className="h-[72px] w-full rounded-xl" />
            <SkelBar className="h-2 w-full rounded-full" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-2.5">
                <SkelBar className="h-3 w-4 rounded-md" />
                <SkelBar className="size-2.5 rounded-full" />
                <SkelBar className="h-3 flex-1 rounded-md" />
                <SkelBar className="h-3 w-16 rounded-md" />
                <SkelBar className="h-3 w-9 rounded-md" />
              </div>
            ))}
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
  error?: ReactNode;
  children?: ReactNode;
}

/** Card chrome shared by every chart: title, period, optional action and loading/empty/error slots. */
export function DChartFrame({ title, period, action, granularity, onGranularityChange, granularityOptions = GRANULARITIES, loading, skeleton, empty, error, children, className, ...props }: ChartFrameProps) {
  const { t } = useDLocalization();
  let body: ReactNode = children;
  if (loading) {
    body = (
      <div aria-busy="true" className="flex flex-col gap-3">
        <span className="sr-only">{t("common.loading")}</span>
        <div aria-hidden="true" className="h-40 animate-pulse rounded-xl bg-(--color-surface-muted)" />
      </div>
    );
  } else if (error) {
    body = (
      <div role="alert" className="py-8 text-center text-sm text-(--color-text-muted)">
        {error === true ? t("chart.error") : error}
      </div>
    );
  } else if (empty) {
    body = <div className="py-8 text-center text-sm text-(--color-text-muted)">{empty}</div>;
  }
  if (loading && skeleton) {
    return <ChartCardSkeleton kind={skeleton} className={className} {...(props as HTMLAttributes<HTMLElement>)} />;
  }
  return (
    <section
      data-ds-component="chart-frame"
      className={cn("flex min-w-0 flex-col gap-4 rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) p-5", className)}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="m-0 text-base font-semibold leading-tight text-(--color-text)">{title}</h3>
          {period ? <p className="m-0 text-xs text-(--color-text-muted)">{period}</p> : null}
        </div>
        {onGranularityChange || action ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {onGranularityChange ? (
              <DTabs value={granularity ?? granularityOptions[0]} defaultValue={granularity ?? granularityOptions[0]} onValueChange={(value) => onGranularityChange(value as ChartGranularity)}>
                <DTabsList aria-label={t("chart.granularity")} className="gap-1 rounded-none bg-transparent p-0">
                  {granularityOptions.map((option) => (
                    <DTabsTrigger
                      key={option}
                      value={option}
                      className={cn("rounded-lg px-2.5 py-1 text-[13px] shadow-none", (granularity ?? granularityOptions[0]) === option ? "bg-(--color-info-soft) text-(--color-info-soft-text) shadow-none" : "bg-transparent hover:bg-(--color-surface-muted)")}
                    >
                      {t(`chart.granularity.${option}`)}
                    </DTabsTrigger>
                  ))}
                </DTabsList>
              </DTabs>
            ) : null}
            {action}
          </div>
        ) : null}
      </header>
      {body}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Comparison menu (legend chip)                                       */
/* ------------------------------------------------------------------ */

export type ChartCompare = "none" | "previous_period" | "previous_year";
export const CHART_COMPARE_OPTIONS: readonly ChartCompare[] = ["none", "previous_period", "previous_year"];

/** Chip that opens a listbox ABOVE it. Keyboard: Arrow keys open and move, Enter/Space select, Escape closes. */
export function ChartCompareMenu({ value, options, onChange }: { value: ChartCompare; options: readonly ChartCompare[]; onChange: (value: ChartCompare) => void }) {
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
        className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-(--color-border) bg-(--color-surface) px-2.5 py-1 text-xs font-medium text-(--color-text) outline-none hover:bg-(--color-surface-muted) focus-visible:ring-2 focus-visible:ring-(--color-focus)/40"
      >
        {value !== "none" ? <DashedSample /> : null}
        {t(`chart.compare.${value}`)}
        <ChevronDownIcon size={14} className="text-(--color-text-muted)" />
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
          className="absolute bottom-full left-0 z-20 mb-2 m-0 flex min-w-44 list-none flex-col gap-0.5 rounded-xl border border-(--color-border) bg-(--color-surface) p-1 shadow-(--shadow-md) outline-none"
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
                  "cursor-pointer flex items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-xs",
                  selected ? "bg-(--color-info-soft) font-medium text-(--color-info-soft-text)" : "text-(--color-text)",
                  highlight === index && !selected && "bg-(--color-surface-muted)",
                  highlight === index && "ring-1 ring-(--color-focus)/40",
                )}
              >
                {t(`chart.compare.${option}`)}
                {selected ? <CheckIcon size={14} /> : null}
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
    <svg width="18" height="4" viewBox="0 0 18 4" aria-hidden="true" className="shrink-0">
      <line x1="1" y1="2" x2="17" y2="2" stroke="color-mix(in srgb, var(--color-text-muted) 55%, var(--color-surface))" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
    </svg>
  );
}
