import {
  forwardRef,
  useId,
  type ChangeEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";

import { cn } from "../cn";
import { useDLocalization } from "../localization";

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

function eventWithValue(value: string): ChangeEvent<HTMLTextAreaElement> {
  return {
    target: { value },
    currentTarget: { value },
  } as ChangeEvent<HTMLTextAreaElement>;
}

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "onChange"
> {
  label?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  onChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void;
  onNativeChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  containerClassName?: string;
}

export const DTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function DTextarea(
    {
      label,
      error,
      hint,
      clearable = true,
      onClear,
      onChange,
      onNativeChange,
      containerClassName,
      className,
      value,
      disabled,
      readOnly,
      id: externalId,
      ...props
    },
    ref,
  ) {
    const { t } = useDLocalization();
    const autoId = useId();
    const id = externalId ?? autoId;
    const hasValue = value !== undefined && value !== null && value !== "";

    const clear = () => {
      const event = eventWithValue("");
      onClear?.();
      onChange?.("", event);
      onNativeChange?.(event);
    };

    return (
      <div
        data-ds-component="textarea"
        className={cn("flex min-w-0 flex-col gap-1.5", containerClassName)}
      >
        {label ? (
          <label
            htmlFor={id}
            className="inline-block w-fit text-sm font-medium text-(--color-text)"
          >
            {label}
          </label>
        ) : null}
        <div className="relative">
          <textarea
            {...props}
            ref={ref}
            id={id}
            value={value}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={Boolean(error) || undefined}
            onChange={(event) => {
              onChange?.(event.target.value, event);
              onNativeChange?.(event);
            }}
            className={cn(
              "min-h-20 w-full resize-y rounded-(--radius-control) border bg-(--color-surface) px-3 py-2 text-sm text-(--color-text) transition-colors duration-150 placeholder:text-(--color-text-muted)/60 focus-visible:border-(--color-brand) focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-brand)/20 disabled:cursor-not-allowed disabled:bg-(--color-surface-muted) disabled:opacity-50 read-only:bg-(--color-surface-muted)",
              error
                ? "border-(--color-danger) focus:ring-(--color-danger)/20"
                : "border-(--color-border)",
              clearable && hasValue && !disabled && !readOnly && "pr-10",
              className,
            )}
          />
          {clearable && hasValue && !disabled && !readOnly ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label={t("textarea.clear")}
              onMouseDown={(event) => event.preventDefault()}
              onClick={clear}
              className="absolute right-2 top-2 cursor-pointer flex size-5 shrink-0 items-center justify-center self-center rounded-md hover:bg-(--color-surface-muted) text-(--color-text-muted) transition-colors"
            >
              <ClearIcon />
            </button>
          ) : null}
        </div>
        {error ? (
          <p className="text-xs text-(--color-danger)">{error}</p>
        ) : null}
        {!error && hint ? (
          <p className="text-xs text-(--color-text-muted)">{hint}</p>
        ) : null}
      </div>
    );
  },
);
