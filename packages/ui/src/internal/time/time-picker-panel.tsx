import { useEffect, useRef } from "react";

import { cn } from "../../cn";
import { useDLocalization } from "../../localization";
import {
  formatTimeValue,
  getMinuteOptions,
  parseTimeValue,
  type TimeMinuteStep,
  type TimePrecision,
} from "./time-utils";

interface TimePickerPanelProps {
  value: string;
  variant: TimePrecision;
  minuteStep: TimeMinuteStep;
  onChange: (value: string) => void;
  className?: string;
}

interface WheelColumnProps {
  label: string;
  optionAriaLabel: (text: string) => string;
  options: readonly number[];
  selected: number;
  onSelect: (value: number) => void;
}

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 5;
const WHEEL_PADDING = ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2);

function WheelColumn({
  label,
  optionAriaLabel,
  options,
  selected,
  onSelect,
}: WheelColumnProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const settleTimerRef = useRef<number | null>(null);
  const selectedIndex = Math.max(0, options.indexOf(selected));

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const top = selectedIndex * ITEM_HEIGHT;
    if (typeof node.scrollTo === "function")
      node.scrollTo({ top, behavior: "auto" });
    else node.scrollTop = top;
  }, [selectedIndex]);

  useEffect(
    () => () => {
      if (settleTimerRef.current !== null)
        window.clearTimeout(settleTimerRef.current);
    },
    [],
  );

  const settleSelection = () => {
    const node = scrollRef.current;
    if (!node) return;
    const index = Math.max(
      0,
      Math.min(options.length - 1, Math.round(node.scrollTop / ITEM_HEIGHT)),
    );
    const next = options[index];
    if (next !== undefined && next !== selected) onSelect(next);
  };

  return (
    <div className="relative z-10 min-w-0 flex-1">
      <span className="sr-only">{label}</span>
      <div
        ref={scrollRef}
        role="group"
        aria-label={label}
        onScroll={() => {
          if (settleTimerRef.current !== null)
            window.clearTimeout(settleTimerRef.current);
          settleTimerRef.current = window.setTimeout(settleSelection, 90);
        }}
        className="h-55 snap-y snap-mandatory overflow-y-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden"
        style={{ paddingBlock: WHEEL_PADDING }}
      >
        {options.map((option, index) => {
          const active = option === selected;
          const distance = Math.abs(index - selectedIndex);
          const text = String(option).padStart(2, "0");
          return (
            <button
              key={option}
              type="button"
              aria-label={optionAriaLabel(text)}
              aria-pressed={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onSelect(option)}
              className={cn(
                "cursor-pointer flex h-11 w-full snap-center appearance-none items-center justify-center border-0 bg-transparent px-2 tabular-nums shadow-none outline-none transition-[color,opacity,font-size] duration-(--motion-duration-fast) focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-focus)/25",
                active
                  ? "text-xl font-semibold text-(--color-text) opacity-100"
                  : distance === 1
                    ? "text-lg font-medium text-(--color-text-muted) opacity-65"
                    : distance === 2
                      ? "text-base text-(--color-text-muted) opacity-35"
                      : "text-sm text-(--color-text-muted) opacity-20",
              )}
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TimePickerPanel({
  value,
  variant,
  minuteStep,
  onChange,
  className,
}: TimePickerPanelProps) {
  const { t } = useDLocalization();
  const parsed = parseTimeValue(value) ?? { hour: 0, minute: 0 };
  const minuteOptions = getMinuteOptions(minuteStep, parsed.minute);
  const hourLabel = t("timePicker.hour");
  const minuteLabel = t("timePicker.minute");

  const selectHour = (hour: number) => {
    onChange(formatTimeValue(hour, variant === "hour" ? 0 : parsed.minute));
  };

  const selectMinute = (minute: number) => {
    onChange(formatTimeValue(parsed.hour, minute));
  };

  return (
    <div
      data-time-picker-wheel="true"
      className={cn(
        "relative mx-auto overflow-hidden rounded-(--radius-panel) bg-(--color-surface)",
        variant === "hour-minute" ? "w-full max-w-61" : "w-full max-w-28",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-11 -translate-y-1/2 rounded-(--radius-control) border border-(--color-border) bg-(--color-surface-muted)/55" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-linear-to-b from-(--color-surface) to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-linear-to-t from-(--color-surface) to-transparent" />

      <div className="relative z-10 flex items-center gap-2">
        <WheelColumn
          label={hourLabel}
          optionAriaLabel={(text) =>
            t("timePicker.hourOption", { value: text })
          }
          options={HOURS}
          selected={parsed.hour}
          onSelect={selectHour}
        />

        {variant === "hour-minute" ? (
          <>
            <span
              aria-hidden="true"
              className="relative z-10 -mx-1 text-xl font-semibold text-(--color-text-muted)"
            >
              :
            </span>
            <WheelColumn
              label={minuteLabel}
              optionAriaLabel={(text) =>
                t("timePicker.minuteOption", { value: text })
              }
              options={minuteOptions}
              selected={parsed.minute}
              onSelect={selectMinute}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
