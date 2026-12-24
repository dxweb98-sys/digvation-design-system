import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../cn";

export interface FilterBarProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Accessible name for the group of filter controls. */
  "aria-label"?: string;
}

/**
 * Layout-only container for filter controls. It owns no filter state and ships
 * no controls: place any `D*` field (DSelect, DRangeDatePicker, DInput, ...)
 * inside it, in a page header or in the `DDataTable` `filters` slot.
 */
export function DFilterBar({ className, children, ...props }: FilterBarProps) {
  return (
    <div
      role="group"
      data-ds-component="filter-bar"
      className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center", className)}
      {...props}
    >
      {children}
    </div>
  );
}
