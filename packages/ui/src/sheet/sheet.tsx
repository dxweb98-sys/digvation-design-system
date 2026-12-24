import type { ReactNode } from "react";
import { cn } from "../cn";
import { DialogHeader, DialogRoot } from "../dialog/dialog";

export type SheetSize = "sm" | "md" | "lg";

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** Sticky footer (actions), kept above the device home indicator. */
  footer?: ReactNode;
  /** Maximum width on wide screens. The sheet is always full width on phones. Default "md". */
  size?: SheetSize;
  closeOnOverlay?: boolean;
  closeOnEscape?: boolean;
  showClose?: boolean;
  /** Drag-handle bar at the top. Presentation only, the sheet is not draggable. Default true. */
  handle?: boolean;
  noPadding?: boolean;
  className?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
}

const SIZE: Record<SheetSize, string> = { sm: "sm:max-w-sm", md: "sm:max-w-lg", lg: "sm:max-w-2xl" };

/**
 * Modal bottom sheet. Built on the same root as `DDialog`, so portal, scroll lock, focus entry and return,
 * Tab trap, Escape, backdrop and exit-before-unmount behave the same. It rises from the bottom at every width;
 * use `DDialog` for a centred decision and `DDropdown` for a small menu next to its trigger.
 */
export function DSheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  closeOnOverlay = true,
  closeOnEscape = true,
  showClose = true,
  handle = true,
  noPadding = false,
  className,
  ariaLabel,
  ariaLabelledBy,
}: SheetProps) {
  return (
    <DialogRoot
      open={open}
      onClose={onClose}
      closeOnOverlay={closeOnOverlay}
      closeOnEscape={closeOnEscape}
      ariaLabelledBy={ariaLabelledBy}
      ariaLabel={ariaLabel ?? (typeof title === "string" ? title : "DSheet")}
      overlayClassName="sm:items-end sm:p-0"
      className={cn(
        "ds-drawer-panel flex max-h-[min(90dvh,calc(100dvh-16px))] w-full flex-col rounded-t-2xl border-t border-(--color-border) bg-(--color-surface) shadow-(--shadow-lg) outline-none",
        SIZE[size],
        className,
      )}
    >
      {handle ? (
        <div aria-hidden="true" className="flex justify-center pb-1 pt-3">
          <div className="h-1 w-10 rounded-full bg-(--color-border)" />
        </div>
      ) : null}
      <DialogHeader title={title} description={description} showClose={showClose} onClose={onClose} />
      <div data-ds-part="sheet-body" className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", !noPadding && "px-5 pt-4", !noPadding && (footer ? "pb-4" : "pb-[max(1rem,env(safe-area-inset-bottom))]"))}>
        {children}
      </div>
      {footer ? <div data-ds-part="sheet-footer" className="border-t border-(--color-border) bg-(--color-surface-muted)/30 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</div> : null}
    </DialogRoot>
  );
}
