import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../cn";
import { useDLocalization } from "../localization";
import { ChevronDownIcon, FilterIcon, XIcon } from "../internal/icons";

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus)/25";

export interface PillOption<T extends string = string> {
  value: T;
  label: ReactNode;
}
export interface PillGroupProps<T extends string = string> {
  options: readonly PillOption<T>[];
  value?: T;
  onChange?: (value: T) => void;
  /** Accessible name for the group. */
  "aria-label"?: string;
  className?: string;
}

/** Single-choice shortcuts. Each pill is a toggle button (`aria-pressed`); the selected one stays selected. */
export function DPillGroup<T extends string = string>({ options, value, onChange, className, ...props }: PillGroupProps<T>) {
  return (
    <div role="group" data-ds-component="pill-group" className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange?.(option.value)}
            className={cn(
              "cursor-pointer inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium leading-[15px] transition-colors duration-(--motion-duration-fast)",
              FOCUS,
              selected
                ? "border-(--color-brand) bg-(--color-brand)/8 text-(--color-brand)"
                : "border-(--color-border) bg-(--color-surface) text-[color-mix(in_srgb,var(--color-text)_75%,var(--color-surface))] hover:bg-(--color-surface-muted)",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export interface FilterButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: ReactNode;
  /** Blue icon and label while a filter is applied. */
  active?: boolean;
  /** Replaces the default filter icon. */
  icon?: ReactNode;
}

/** `[icon | label | chevron]` trigger for a filter popover. Use it as the `trigger` of `DDropdown`. */
export const DFilterButton = forwardRef<HTMLButtonElement, FilterButtonProps>(function DFilterButton(
  { label, active = false, icon, className, type = "button", ...props },
  ref,
) {
  const divider = <span aria-hidden="true" className="h-[18px] w-px shrink-0 bg-(--color-border)" />;
  return (
    <button
      ref={ref}
      type={type}
      data-ds-component="filter-button"
      data-active={active || undefined}
      className={cn(
        "cursor-pointer inline-flex h-10 max-w-full items-center rounded-(--radius-control) border border-(--color-border) bg-(--color-surface) text-sm font-medium transition-colors duration-(--motion-duration-fast) hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-50",
        FOCUS,
        active ? "text-(--color-brand)" : "text-(--color-text)",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={cn("inline-flex h-full w-[38px] shrink-0 items-center justify-center [&_svg]:size-4", active ? "text-(--color-brand)" : "text-(--color-text-muted)")}>
        {icon ?? <FilterIcon />}
      </span>
      {divider}
      <span className="min-w-0 truncate px-3.5">{label}</span>
      {divider}
      <span aria-hidden="true" className="inline-flex h-full w-9 shrink-0 items-center justify-center text-(--color-text-muted)"><ChevronDownIcon className="size-4" /></span>
    </button>
  );
});

export interface FilterChipProps {
  /** Muted part, e.g. "Bandingkan". */
  label: ReactNode;
  /** Strong part, e.g. "Tahun lalu". */
  value: ReactNode;
  /** Shows the remove button when set. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Default is localized. */
  removeLabel?: string;
  className?: string;
}

/** Applied-filter chip. Wraps long text instead of clipping; the remove control is a real button. */
export function DFilterChip({ label, value, onRemove, removeLabel, className }: FilterChipProps) {
  const { t } = useDLocalization();
  return (
    <span
      data-ds-component="filter-chip"
      className={cn("inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full border border-(--color-brand)/20 bg-(--color-brand)/8 py-[5px] pl-3 pr-2 text-xs leading-[15px]", !onRemove && "pr-3", className)}
    >
      <span className="min-w-0 break-words text-(--color-brand)/75">
        {label} <strong className="font-semibold text-(--color-brand)">{value}</strong>
      </span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? t("filterChip.remove", { label: String(typeof label === "string" ? label : "") })}
          className={cn("cursor-pointer inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-(--color-surface) text-(--color-brand) hover:bg-(--color-brand)/15", FOCUS)}
        >
          <XIcon aria-hidden="true" className="size-2" strokeWidth={3} />
        </button>
      ) : null}
    </span>
  );
}
