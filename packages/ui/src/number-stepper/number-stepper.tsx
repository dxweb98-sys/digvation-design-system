import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../cn";
import { DDecimalInput } from "../input";
import { MinusIcon, PlusIcon } from "../internal/icons";
import { useDLocalization } from "../localization";

export interface NumberStepperProps {
  /** Decimal string, never a float. Empty counts as 0 when stepping. */
  value: string;
  onValueChange: (value: string) => void;
  /** Default 0: quantities cannot go negative. */
  min?: number;
  max?: number;
  step?: number;
  integer?: boolean;
  /** Maximum decimals when typing. Default 4. */
  scale?: number;
  label?: ReactNode;
  disabled?: boolean;
  error?: ReactNode;
  className?: string;
  "aria-label"?: string;
}

const decimals = (n: number | string | undefined) => String(n ?? "").split(".")[1]?.length ?? 0;
const clamp = (n: number, min: number, max?: number) => Math.min(max ?? Infinity, Math.max(min, n));

/** Steps a decimal string without float drift (works on integers scaled by the widest decimal count). */
export function stepNumberString(value: string, direction: 1 | -1, step: number, min: number, max?: number): string {
  const d = Math.max(decimals(value), decimals(step), decimals(min), decimals(max));
  const f = 10 ** d;
  const next = clamp(Math.round(Number(value || 0) * f) + direction * Math.round(step * f), Math.round(min * f), max === undefined ? undefined : Math.round(max * f));
  const text = (next / f).toFixed(d);
  return d ? text.replace(/\.?0+$/, "") : text;
}

const HOLD_DELAY_MS = 400;
const HOLD_REPEAT_MS = 80;
const BUTTON =
  "grid size-11 shrink-0 cursor-pointer appearance-none place-items-center rounded-lg border border-(--color-border) bg-(--color-surface) p-0 text-(--color-text) outline-none transition-colors hover:bg-(--color-surface-muted) focus-visible:ring-2 focus-visible:ring-(--color-brand) disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-(--color-surface)";

/** Quantity input with − and + buttons. Typing, arrow keys and press-and-hold all step the same decimal string. */
export function DNumberStepper({ value, onValueChange, min = 0, max, step = 1, integer = false, scale = 4, label, disabled, error, className, "aria-label": ariaLabel }: NumberStepperProps) {
  const { t } = useDLocalization();
  const latest = useRef(value);
  latest.current = value;
  const timers = useRef<{ delay?: number; repeat?: number }>({});
  const stop = () => {
    window.clearTimeout(timers.current.delay);
    window.clearInterval(timers.current.repeat);
  };
  useEffect(() => stop, []);

  const num = Number(value || 0);
  const atMin = num <= min;
  const atMax = max !== undefined && num >= max;

  const bump = (direction: 1 | -1) => {
    const next = stepNumberString(latest.current, direction, step, min, max);
    if (next === latest.current) return stop();
    latest.current = next;
    onValueChange(next);
  };
  const hold = (direction: 1 | -1) => ({
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button > 0) return;
      bump(direction);
      timers.current.delay = window.setTimeout(() => {
        timers.current.repeat = window.setInterval(() => bump(direction), HOLD_REPEAT_MS);
      }, HOLD_DELAY_MS);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // Keyboard activation has no pointer events (detail 0); pointer clicks were already handled on press.
    onClick: (event: React.MouseEvent) => {
      if (event.detail === 0) bump(direction);
    },
  });

  return (
    <div className={cn("inline-flex flex-col gap-1", className)} data-ds-component="number-stepper">
      {label ? <span className="text-sm font-medium text-(--color-text)">{label}</span> : null}
      <div className="flex items-center gap-2">
        <button type="button" aria-label={t("stepper.decrease")} disabled={disabled || atMin} className={BUTTON} {...hold(-1)}>
          <MinusIcon />
        </button>
        <DDecimalInput
          value={value}
          onValueChange={onValueChange}
          integer={integer}
          scale={scale}
          disabled={disabled}
          clearable={false}
          aria-label={ariaLabel}
          error={error}
          containerClassName="w-24"
          className="text-center tabular-nums"
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              bump(event.key === "ArrowUp" ? 1 : -1);
            }
          }}
          onBlur={() => {
            if (value === "") return;
            const clamped = clamp(num, min, max);
            if (clamped !== num) onValueChange(String(clamped));
          }}
        />
        <button type="button" aria-label={t("stepper.increase")} disabled={disabled || atMax} className={BUTTON} {...hold(1)}>
          <PlusIcon />
        </button>
      </div>
    </div>
  );
}
