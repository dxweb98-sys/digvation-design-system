import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "../cn";
import { useDLocalization } from "../localization";
import { isMonthDisabled, isYearDisabled, type DateBounds } from "./date-bounds";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const NAV_BUTTON =
  "cursor-pointer flex size-8 shrink-0 items-center justify-center rounded-(--radius-menu-item) text-(--color-text-muted) hover:bg-(--color-surface-muted) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-brand) disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

const CELL =
  "cursor-pointer flex h-11 items-center justify-center rounded-lg text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-brand) sm:h-10";

/**
 * Calendar header that looks like plain text. It is only a button for the keyboard and assistive tech:
 * hover and focus add a subtle colour change, nothing else changes permanently.
 */
export function MonthYearHeader({
  expanded,
  onToggle,
  className,
  buttonRef,
  ariaLabel,
  children,
}: {
  ariaLabel?: string;
  expanded: boolean;
  onToggle: () => void;
  className?: string;
  buttonRef?: React.Ref<HTMLButtonElement>;
  children: ReactNode;
}) {
  const { t } = useDLocalization();
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={ariaLabel ?? t("datePicker.selectMonthYear")}
      aria-expanded={expanded}
      onClick={onToggle}
      className={cn(
        "cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0 text-inherit shadow-none transition-colors hover:text-(--color-brand) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand)",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Move focus through enabled cells of a 3-column grid (arrows, Home, End). */
function onGridKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
  const cells = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-cell]"));
  const current = cells.indexOf(document.activeElement as HTMLButtonElement);
  if (current < 0) return;
  let next = current;
  if (event.key === "Home") next = 0;
  else if (event.key === "End") next = cells.length - 1;
  else if (event.key in steps) next = current + steps[event.key];
  else return;
  event.preventDefault();
  const direction = next >= current ? 1 : -1;
  while (next >= 0 && next < cells.length && cells[next].getAttribute("aria-disabled") === "true") next += direction;
  if (next >= 0 && next < cells.length) cells[next].focus();
}

export interface MonthYearViewProps extends DateBounds {
  year: number;
  month: number;
  months: readonly string[];
  today: Date;
  /** Choose a month: the parent returns to the day grid on it. */
  onSelect: (year: number, month: number) => void;
  /** Leave without changing anything. */
  onClose: () => void;
  className?: string;
}

export function MonthYearView({
  year,
  month,
  months,
  today,
  minDate,
  maxDate,
  onSelect,
  onClose,
  className,
}: MonthYearViewProps) {
  const { t } = useDLocalization();
  const bounds: DateBounds = { minDate, maxDate };
  const [level, setLevel] = useState<"month" | "year">("month");
  const [viewYear, setViewYear] = useState(year);
  // The 12-year grid is centred on the current year: 2026 -> 2020 – 2031.
  const [decadeStart, setDecadeStart] = useState(year - 6);
  const rootRef = useRef<HTMLDivElement>(null);

  // Put focus on the selected month (or the first enabled one) when the view opens or changes level.
  useEffect(() => {
    const cells = rootRef.current?.querySelectorAll<HTMLButtonElement>("button[data-cell]");
    const target =
      rootRef.current?.querySelector<HTMLButtonElement>("button[data-cell][aria-pressed='true']:not([aria-disabled='true'])") ??
      Array.from(cells ?? []).find((cell) => cell.getAttribute("aria-disabled") !== "true");
    target?.focus();
  }, [level]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape") return;
    // Escape only steps back here; it must not close the whole popover.
    event.stopPropagation();
    event.preventDefault();
    if (level === "year") setLevel("month");
    else onClose();
  };

  const prevDisabled =
    level === "month"
      ? isYearDisabled(viewYear - 1, bounds)
      : isYearDisabled(decadeStart - 1, bounds);
  const nextDisabled =
    level === "month"
      ? isYearDisabled(viewYear + 1, bounds)
      : isYearDisabled(decadeStart + 12, bounds);

  const cellState = (selected: boolean, disabled: boolean, current: boolean) =>
    cn(
      CELL,
      selected
        ? "bg-(--color-brand) font-medium text-(--color-brand-foreground)"
        : "text-(--color-text) hover:bg-(--color-surface-muted)",
      current && !selected && "ring-1 ring-(--color-brand)/40",
      disabled && "cursor-not-allowed opacity-30 hover:bg-transparent",
    );

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={t("datePicker.selectMonthYear")}
      onKeyDown={onKeyDown}
      className={cn("flex min-h-64 flex-col gap-3", className)}
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={level === "month" ? t("datePicker.previousYear") : t("datePicker.previousYears")}
          disabled={prevDisabled}
          onClick={() => (level === "month" ? setViewYear((y) => y - 1) : setDecadeStart((s) => s - 12))}
          className={NAV_BUTTON}
        >
          <ChevronLeftIcon />
        </button>
        {level === "month" ? (
          <MonthYearHeader
            expanded={false}
            ariaLabel={t("datePicker.selectYear")}
            onToggle={() => {
              setDecadeStart(viewYear - 6);
              setLevel("year");
            }}
            className="text-sm font-medium text-(--color-text)"
          >
            {viewYear}
          </MonthYearHeader>
        ) : (
          <span className="text-sm font-medium text-(--color-text)">
            {decadeStart} – {decadeStart + 11}
          </span>
        )}
        <button
          type="button"
          aria-label={level === "month" ? t("datePicker.nextYear") : t("datePicker.nextYears")}
          disabled={nextDisabled}
          onClick={() => (level === "month" ? setViewYear((y) => y + 1) : setDecadeStart((s) => s + 12))}
          className={NAV_BUTTON}
        >
          <ChevronRightIcon />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2" onKeyDown={onGridKeyDown}>
        {level === "month"
          ? months.map((name, index) => {
              const disabled = isMonthDisabled(viewYear, index, bounds);
              const selected = viewYear === year && index === month;
              const current = viewYear === today.getFullYear() && index === today.getMonth();
              return (
                <button
                  key={name}
                  type="button"
                  data-cell
                  aria-disabled={disabled || undefined}
                  aria-pressed={selected}
                  aria-label={`${name} ${viewYear}`}
                  aria-current={current ? "date" : undefined}
                  onClick={() => !disabled && onSelect(viewYear, index)}
                  className={cellState(selected, disabled, current)}
                >
                  {name.slice(0, 3)}
                </button>
              );
            })
          : Array.from({ length: 12 }, (_, index) => decadeStart + index).map((value) => {
              const disabled = isYearDisabled(value, bounds);
              return (
                <button
                  key={value}
                  type="button"
                  data-cell
                  aria-disabled={disabled || undefined}
                  aria-pressed={value === viewYear}
                  onClick={() => {
                    if (disabled) return;
                    setViewYear(value);
                    setLevel("month");
                  }}
                  className={cellState(value === viewYear, disabled, value === today.getFullYear())}
                >
                  {value}
                </button>
              );
            })}
      </div>
    </div>
  );
}
