import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "../cn";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export const DCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function DCheckbox({ className, disabled, ...props }, ref) {
    return (
      <label
        data-ds-component="checkbox"
        className={cn(
          "inline-flex size-4.5 shrink-0 cursor-pointer",
          disabled && "cursor-not-allowed",
          className,
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />

        <span
          aria-hidden="true"
          className={cn(
            "grid size-4.5 shrink-0 place-items-center",
            "rounded-(--radius-control)",
            "border-[1.5px] border-(--color-brand)",
            "bg-(--color-surface)",
            "text-(--color-brand-foreground)",
            "transition-colors",

            // Checked
            "peer-checked:border-(--color-brand)",
            "peer-checked:bg-(--color-brand)",
            "peer-checked:[&>svg]:opacity-100",

            // Focus
            "peer-focus-visible:ring-2",
            "peer-focus-visible:ring-(--color-brand)/20",

            // Disabled
            "peer-disabled:cursor-not-allowed",
            "peer-disabled:opacity-50",
          )}
        >
          <svg
            viewBox="0 0 14 14"
            className="size-3 opacity-0 transition-opacity"
            aria-hidden="true"
          >
            <path
              d="m2.5 8 2.4 2.4L12 3.4"
              fill="none"
              stroke="white"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
        </span>
      </label>
    );
  },
);
