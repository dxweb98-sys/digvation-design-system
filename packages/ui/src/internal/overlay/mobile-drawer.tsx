import { useEffect, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../cn";
import { lockDocumentScroll } from "../scroll-lock";

export interface MobileDrawerProps {
  open: boolean;
  /** Called when the backdrop is pressed. */
  onBackdropPress: () => void;
  panelRef?: Ref<HTMLDivElement>;
  /** `data-ds-component` of the root; `panelComponent` also tags the panel. */
  component: string;
  panelComponent?: string;
  /** Root z-index class. Default `z-9999`. */
  zClassName?: string;
  panelClassName?: string;
  rootProps?: HTMLAttributes<HTMLDivElement>;
  panelProps?: HTMLAttributes<HTMLDivElement>;
  children: ReactNode;
}

/**
 * The one bottom-sheet surface of the anchored overlays on phones (dropdown, date-time picker, notification panel):
 * backdrop, slide motion, safe-area padding, handle and page scroll lock. Roles, focus and dismissal stay with the owner.
 * Render it only while the drawer is mounted (see `usePresence`). `DSheet` is the modal variant for app content.
 */
export function MobileDrawer({ open, onBackdropPress, panelRef, component, panelComponent, zClassName = "z-9999", panelClassName, rootProps, panelProps, children }: MobileDrawerProps) {
  useEffect(() => lockDocumentScroll(), []);
  const state = open ? "open" : "closed";
  return (
    <div
      {...rootProps}
      data-ds-component={component}
      data-ds-surface="drawer"
      data-state={state}
      className={cn("fixed inset-0 flex items-end justify-center overflow-hidden", zClassName)}
    >
      <div
        aria-hidden="true"
        data-state={state}
        className="ds-overlay-backdrop absolute inset-0 bg-slate-950/45 backdrop-blur-[1px]"
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return;
          // Keeps the owner's document-level outside-click listener from closing a second time.
          event.stopPropagation();
          onBackdropPress();
        }}
      />
      <div
        {...panelProps}
        ref={panelRef}
        data-ds-component={panelComponent}
        data-ds-surface="drawer"
        data-state={state}
        className={cn(
          "ds-drawer-panel relative z-10 flex max-h-[min(88dvh,calc(100dvh-16px))] w-full flex-col overflow-hidden rounded-t-2xl border-t border-(--color-border) bg-(--color-surface) pb-[max(12px,env(safe-area-inset-bottom))] shadow-(--shadow-lg) outline-none",
          panelClassName,
        )}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-(--color-border)" />
        {children}
      </div>
    </div>
  );
}
