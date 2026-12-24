import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cn } from "../cn";
import {
  DDropdown,
  useDropdownClose,
  type FloatingScrollBehavior,
} from "../dropdown";
import {
  getLocalizedMonthNames,
  getLocalizedWeekdayNames,
  useDLocalization,
} from "../localization";
import {
  isDayDisabled,
  isMonthDisabled,
  type DateBounds,
} from "../internal/date-bounds";
import { MonthYearHeader, MonthYearView } from "../internal/month-year-view";
import { INPUT_SIZE_STYLES, type InputSize } from "../shared";

export interface DateRangeValue {
  start?: string;
  end?: string;
}
export interface RangeDatePickerProps {
  label?: ReactNode;
  placeholder?: string;
  value?: DateRangeValue;
  size?: InputSize;
  onChange?: (value: DateRangeValue) => void;
  error?: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  clearable?: boolean;
  containerClassName?: string;
  scrollBehavior?: FloatingScrollBehavior;
  /** Earliest selectable day (YYYY-MM-DD). Quick ranges are clamped to it. */
  minDate?: string;
  /** Latest selectable day (YYYY-MM-DD). Quick ranges are clamped to it. */
  maxDate?: string;
  /** Extra rule for disabling days. A range start or end cannot be a disabled day. */
  isDateDisabled?: (date: Date) => boolean;
  /** Also reject a range that spans a disabled day in between. Default false. */
  disallowDisabledInRange?: boolean;
  /** Clicking a month header opens a month and year selector. Default true. */
  showMonthYearPicker?: boolean;
}

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const parseDate = (value?: string) =>
  value ? new Date(`${value}T00:00:00`) : null;
const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);
const addMonth = (date: Date, amount: number) =>
  new Date(date.getFullYear(), date.getMonth() + amount, 1);
const isSameDate = (a?: Date | null, b?: Date | null) =>
  Boolean(a && b && formatDate(a) === formatDate(b));
const getStartOfWeek = (date: Date) => {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() + (day === 0 ? -6 : 1 - day));
  result.setHours(0, 0, 0, 0);
  return result;
};
const getEndOfWeek = (date: Date) => {
  const result = getStartOfWeek(date);
  result.setDate(result.getDate() + 6);
  return result;
};
const getStartOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);
const getEndOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth() + 1, 0);
const getStartOfYear = (date: Date) => new Date(date.getFullYear(), 0, 1);
const getEndOfYear = (date: Date) => new Date(date.getFullYear(), 11, 31);

type QuickRangeType =
  | "today"
  | "yesterday"
  | "this_week"
  | "last_week"
  | "this_month"
  | "last_month"
  | "this_year"
  | "last_year"
  | "all_time";
const QUICK_RANGE_TYPES: QuickRangeType[] = [
  "today",
  "yesterday",
  "this_week",
  "last_week",
  "this_month",
  "last_month",
  "this_year",
  "last_year",
  "all_time",
];
const QUICK_RANGE_KEYS: Record<QuickRangeType, string> = {
  today: "rangeDatePicker.today",
  yesterday: "rangeDatePicker.yesterday",
  this_week: "rangeDatePicker.thisWeek",
  last_week: "rangeDatePicker.lastWeek",
  this_month: "rangeDatePicker.thisMonth",
  last_month: "rangeDatePicker.lastMonth",
  this_year: "rangeDatePicker.thisYear",
  last_year: "rangeDatePicker.lastYear",
  all_time: "rangeDatePicker.allTime",
};

function quickRange(type: QuickRangeType): {
  start: Date | null;
  end: Date | null;
} {
  const now = new Date();
  if (type === "today") return { start: now, end: now };
  if (type === "yesterday") {
    const date = new Date(now);
    date.setDate(date.getDate() - 1);
    return { start: date, end: new Date(date) };
  }
  if (type === "this_week")
    return { start: getStartOfWeek(now), end: getEndOfWeek(now) };
  if (type === "last_week") {
    const date = new Date(now);
    date.setDate(date.getDate() - 7);
    return { start: getStartOfWeek(date), end: getEndOfWeek(date) };
  }
  if (type === "this_month")
    return { start: getStartOfMonth(now), end: getEndOfMonth(now) };
  if (type === "last_month") {
    const date = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return { start: getStartOfMonth(date), end: getEndOfMonth(date) };
  }
  if (type === "this_year")
    return { start: getStartOfYear(now), end: getEndOfYear(now) };
  if (type === "last_year") {
    const date = new Date(now.getFullYear() - 1, 0, 1);
    return { start: getStartOfYear(date), end: getEndOfYear(date) };
  }
  return { start: null, end: null };
}
function getQuickActive(
  type: QuickRangeType,
  start?: Date | null,
  end?: Date | null,
  limits: RangeLimits = {},
) {
  if (type === "all_time") return !start && !end;
  const target = resolveQuick(type, limits);
  if (!target) return false;
  return isSameDate(start, target.start) && isSameDate(end, target.end);
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
    >
      <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}
function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={cn("size-3.5 transition-transform", open && "rotate-180")}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
function ClearIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-3.5"
    >
      <path d="m18 6-12 12M6 6l12 12" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-3.5"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

type RangeLimits = DateBounds & { disallowDisabledInRange?: boolean };

/** A quick range clamped to min/max; null when nothing selectable is left (the preset is then disabled). */
function resolveQuick(type: QuickRangeType, limits: RangeLimits) {
  const range = quickRange(type);
  if (type === "all_time") {
    return limits.minDate || limits.maxDate ? null : range;
  }
  let { start, end } = range;
  if (!start || !end) return null;
  const min = parseDate(limits.minDate?.split("T")[0]);
  const max = parseDate(limits.maxDate?.split("T")[0]);
  if (min && start < min) start = min;
  if (max && end > max) end = max;
  if (start > end) return null;
  return { start, end };
}

function RangeDropdownContent({
  value,
  onChange,
  minDate,
  maxDate,
  isDateDisabled,
  disallowDisabledInRange = false,
  showMonthYearPicker = true,
}: {
  value?: DateRangeValue;
  onChange?: (value: DateRangeValue) => void;
} & RangeLimits & { showMonthYearPicker?: boolean }) {
  const limits: RangeLimits = {
    minDate,
    maxDate,
    isDateDisabled,
    disallowDisabledInRange,
  };
  const [monthYearSide, setMonthYearSide] = useState<"left" | "right" | null>(
    null,
  );
  const headerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const closeMonthYear = (side: "left" | "right") => {
    setMonthYearSide(null);
    setTimeout(() => headerRefs.current[side]?.focus(), 0);
  };
  const close = useDropdownClose();
  const { locale, t } = useDLocalization();
  const days = useMemo(
    () => getLocalizedWeekdayNames(locale, "short"),
    [locale],
  );
  const months = useMemo(() => getLocalizedMonthNames(locale), [locale]);
  const today = useMemo(() => new Date(), []);
  const selectedStart = useMemo(() => parseDate(value?.start), [value?.start]);
  const selectedEnd = useMemo(() => parseDate(value?.end), [value?.end]);
  const [tempStart, setTempStart] = useState<Date | null>(selectedStart);
  const [tempEnd, setTempEnd] = useState<Date | null>(selectedEnd);
  const [quickType, setQuickType] = useState<QuickRangeType | null>(null);
  const [leftMonth, setLeftMonth] = useState<Date>(() =>
    startOfMonth(selectedStart || today),
  );
  const rightMonth = useMemo(() => addMonth(leftMonth, 1), [leftMonth]);

  const syncTempFromValue = () => {
    const nextStart = parseDate(value?.start);
    const nextEnd = parseDate(value?.end);
    setTempStart(nextStart);
    setTempEnd(nextEnd);
    setQuickType(null);
    setLeftMonth(startOfMonth(nextStart || today));
  };
  useEffect(() => {
    syncTempFromValue();
  }, [value?.start, value?.end]);

  const hasDisabledBetween = (from: Date, to: Date) => {
    for (
      let day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
      day < to;
      day.setDate(day.getDate() + 1)
    ) {
      if (isDayDisabled(day, limits)) return true;
    }
    return false;
  };
  const selectDate = (date: Date) => {
    if (isDayDisabled(date, limits)) return;
    setQuickType(null);
    const spansDisabled =
      disallowDisabledInRange &&
      tempStart &&
      !tempEnd &&
      date >= tempStart &&
      hasDisabledBetween(tempStart, date);
    if (!tempStart || tempEnd || date < tempStart || spansDisabled) {
      setTempStart(date);
      setTempEnd(null);
      setLeftMonth(startOfMonth(date));
      return;
    }
    setTempEnd(date);
  };
  const selectQuick = (type: QuickRangeType) => {
    const range = resolveQuick(type, limits);
    if (!range) return;
    setQuickType(type);
    setTempStart(range.start);
    setTempEnd(range.end);
    setLeftMonth(startOfMonth(range.start || today));
  };
  const apply = () => {
    if (quickType === "all_time") {
      onChange?.({ start: undefined, end: undefined });
      close?.();
      return;
    }
    if (!tempStart || !tempEnd) return;
    onChange?.({ start: formatDate(tempStart), end: formatDate(tempEnd) });
    close?.();
  };

  const renderCalendar = (monthDate: Date, side: "left" | "right") => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    if (monthYearSide === side) {
      return (
        <div className="min-w-0 flex-1">
          <MonthYearView
            year={year}
            month={month}
            months={months}
            today={today}
            minDate={minDate}
            maxDate={maxDate}
            onClose={() => closeMonthYear(side)}
            onSelect={(nextYear, nextMonth) => {
              // The right month always follows the left one (right = left + 1).
              setLeftMonth(
                new Date(nextYear, nextMonth - (side === "right" ? 1 : 0), 1),
              );
              closeMonthYear(side);
            }}
          />
        </div>
      );
    }
    return (
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center justify-between">
          {side === "left" ? (
            <button
              type="button"
              aria-label={t("common.previousMonth")}
              disabled={isMonthDisabled(
                addMonth(leftMonth, -1).getFullYear(),
                addMonth(leftMonth, -1).getMonth(),
                limits,
              )}
              onClick={() => setLeftMonth((prev) => addMonth(prev, -1))}
              className="cursor-pointer flex size-7 items-center justify-center rounded-lg text-(--color-text-muted) hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronIcon direction="left" />
            </button>
          ) : (
            <div className="size-7" />
          )}
          {showMonthYearPicker ? (
            <MonthYearHeader
              buttonRef={(node) => {
                headerRefs.current[side] = node;
              }}
              expanded={monthYearSide === side}
              onToggle={() =>
                setMonthYearSide((current) => (current === side ? null : side))
              }
              className="text-xs font-semibold text-(--color-text) sm:text-sm"
            >
              {months[month]} {year}
            </MonthYearHeader>
          ) : (
            <span className="text-xs font-semibold text-(--color-text) sm:text-sm">
              {months[month]} {year}
            </span>
          )}
          {side === "right" ? (
            <button
              type="button"
              aria-label={t("common.nextMonth")}
              disabled={isMonthDisabled(
                addMonth(rightMonth, 1).getFullYear(),
                addMonth(rightMonth, 1).getMonth(),
                limits,
              )}
              onClick={() => setLeftMonth((prev) => addMonth(prev, 1))}
              className="cursor-pointer flex size-7 items-center justify-center rounded-lg text-(--color-text-muted) hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronIcon direction="right" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={t("common.nextMonth")}
              disabled={isMonthDisabled(
                addMonth(rightMonth, 1).getFullYear(),
                addMonth(rightMonth, 1).getMonth(),
                limits,
              )}
              onClick={() => setLeftMonth((prev) => addMonth(prev, 1))}
              className="cursor-pointer flex size-7 items-center justify-center rounded-lg text-(--color-text-muted) hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent sm:invisible"
            >
              <ChevronIcon direction="right" />
            </button>
          )}
        </div>
        <div className="mb-1.5 grid grid-cols-7 gap-0.5 text-[10px] text-(--color-text-muted) sm:text-xs">
          {days.map((day) => (
            <div key={`${side}-${day}`} className="text-center font-medium">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: firstDay }).map((_, index) => (
            <div key={`${side}-empty-${index}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, index) => {
            const date = new Date(year, month, index + 1);
            const start = isSameDate(date, tempStart);
            const end = isSameDate(date, tempEnd);
            const selected = start || end;
            const inRange = Boolean(
              tempStart && tempEnd && date > tempStart && date < tempEnd,
            );
            const isToday = isSameDate(date, today);
            const dayDisabled = isDayDisabled(date, limits);
            return (
              <button
                key={`${side}-${formatDate(date)}`}
                type="button"
                disabled={dayDisabled}
                onClick={() => selectDate(date)}
                className={cn(
                  "cursor-pointer h-8 rounded-md text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent sm:h-8 sm:text-sm",
                  selected && "bg-(--color-brand) font-semibold text-white",
                  !selected &&
                    inRange &&
                    "bg-(--color-brand)/10 text-(--color-brand)",
                  !selected && !inRange && "hover:bg-(--color-surface-muted)",
                  !selected && isToday && "ring-1 ring-(--color-brand)/40",
                )}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const summary =
    tempStart && tempEnd
      ? `${formatDate(tempStart)} — ${formatDate(tempEnd)}`
      : quickType === "all_time"
        ? t("rangeDatePicker.summaryAllTime")
        : t("rangeDatePicker.summarySelect");

  return (
    <div className="w-full p-3 sm:w-[min(560px,calc(100vw-16px))]">
      <div className="mb-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold text-(--color-text)">
            {t("rangeDatePicker.quickRange")}
          </p>
          <span className="text-[10px] text-(--color-text-muted)">
            {t("common.optional")}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 sm:grid-cols-5">
          {QUICK_RANGE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              disabled={!resolveQuick(type, limits)}
              onClick={() => selectQuick(type)}
              className={cn(
                "cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 min-h-8 rounded-lg px-2 py-1.5 text-center text-[11px] font-medium leading-tight transition-colors",
                getQuickActive(type, tempStart, tempEnd, limits)
                  ? "bg-(--color-brand)/10 text-(--color-brand)"
                  : "bg-(--color-surface-muted)/55 text-(--color-text-muted) hover:bg-(--color-surface-muted) hover:text-(--color-text)",
              )}
            >
              {t(QUICK_RANGE_KEYS[type])}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 border-t border-(--color-border) pt-3 sm:grid-cols-2">
        {renderCalendar(leftMonth, "left")}
        {renderCalendar(rightMonth, "right")}
      </div>
      <div className="mt-3 flex flex-col gap-2 border-t border-(--color-border) pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 truncate text-[11px] text-(--color-text-muted)">
          {summary}
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              syncTempFromValue();
              close?.();
            }}
            className="cursor-pointer h-8 rounded-lg px-3 text-xs font-medium text-(--color-text-muted) hover:bg-(--color-surface-muted)"
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            disabled={quickType !== "all_time" && (!tempStart || !tempEnd)}
            onClick={apply}
            className="cursor-pointer inline-flex h-8 items-center gap-1.5 rounded-lg bg-(--color-brand) px-3 text-xs font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckIcon />
            {t("common.apply")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DRangeDatePicker({
  label,
  placeholder,
  value,
  size = "md",
  onChange,
  error,
  hint,
  disabled = false,
  clearable = true,
  containerClassName,
  scrollBehavior = "close",
  minDate,
  maxDate,
  isDateDisabled,
  disallowDisabledInRange = false,
  showMonthYearPicker = true,
}: RangeDatePickerProps) {
  const id = useId();
  const { locale, t } = useDLocalization();

  const months = useMemo(() => getLocalizedMonthNames(locale), [locale]);

  const s = INPUT_SIZE_STYLES[size];

  const formatDisplayDate = (raw: string) => {
    const date = parseDate(raw);

    return date
      ? `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
      : "";
  };

  const displayValue = useMemo(
    () =>
      value?.start && value?.end
        ? `${formatDisplayDate(value.start)} - ${formatDisplayDate(value.end)}`
        : "",
    [value?.start, value?.end, months],
  );

  const resolvedPlaceholder = placeholder ?? t("rangeDatePicker.placeholder");

  const hasClearButton = clearable && Boolean(displayValue) && !disabled;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col items-start gap-1.5",
        containerClassName,
      )}
    >
      {label ? (
        <label
          htmlFor={id}
          className={cn(
            s.label,
            "inline-block w-fit font-medium text-(--color-text)",
          )}
        >
          {label}
        </label>
      ) : null}

      <DDropdown
        placement="bottom-end"
        contentRole="dialog"
        contentPadding={false}
        contentClassName="overflow-y-auto overscroll-contain"
        scrollBehavior={scrollBehavior}
        trigger={({ open }) => (
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              "inline-flex w-82.5 max-w-full items-center gap-2 rounded-lg border bg-(--color-surface) text-left",
              "focus-visible:border-(--color-brand) focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-brand)/20",
              "disabled:cursor-not-allowed disabled:bg-(--color-surface-muted) disabled:opacity-50",
              s.input,
              error ? "border-(--color-danger)" : "border-(--color-border)",
              displayValue
                ? "text-(--color-text)"
                : "text-(--color-text-muted)/60",
            )}
          >
            <span className="flex size-4 shrink-0 items-center justify-center text-(--color-text-muted)">
              <CalendarIcon />
            </span>

            <span className="min-w-0 flex-1 truncate whitespace-nowrap">
              {displayValue || resolvedPlaceholder}
            </span>

            {clearable && displayValue && !disabled ? (
              <span
                role="button"
                tabIndex={0}
                aria-label={t("rangeDatePicker.clear")}
                onMouseDown={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                }}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();

                  onChange?.({
                    start: undefined,
                    end: undefined,
                  });
                }}
                className="flex size-4 shrink-0 items-center justify-center self-center rounded-md hover:bg-(--color-surface-muted) cursor-pointer text-(--color-text-muted) transition-colors"
              >
                <ClearIcon />
              </span>
            ) : null}

            {!disabled ? (
              <span className="flex size-4 shrink-0 items-center justify-center self-center rounded-md hover:bg-(--color-surface-muted) cursor-pointer text-(--color-text-muted) transition-colors">
                <ChevronDownIcon open={open} />
              </span>
            ) : null}
          </button>
        )}
      >
        <RangeDropdownContent
          value={value}
          onChange={onChange}
          minDate={minDate}
          maxDate={maxDate}
          isDateDisabled={isDateDisabled}
          disallowDisabledInRange={disallowDisabledInRange}
          showMonthYearPicker={showMonthYearPicker}
        />
      </DDropdown>

      {error ? <p className="text-xs text-(--color-danger)">{error}</p> : null}

      {!error && hint ? (
        <p className="text-xs text-(--color-text-muted)">{hint}</p>
      ) : null}
    </div>
  );
}
