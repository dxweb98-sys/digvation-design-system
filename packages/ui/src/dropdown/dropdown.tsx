import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "../cn";
import {
  useFloatingPosition,
  type FloatingPlacement,
  type FloatingScrollBehavior,
} from "../internal/floating/use-floating-position";
import {
  useIsMobileOverlay,
  usePresence,
} from "../internal/overlay/use-overlay";
import { lockDocumentScroll } from "../internal/scroll-lock";
import { DropdownContext } from "./dropdown-context";

export interface DropdownProps {
  trigger: (context: { open: boolean }) => ReactNode;
  children: ReactNode;
  placement?: FloatingPlacement;
  matchWidth?: boolean;
  onClose?: () => void;
  closeOnItemClick?: boolean;
  closeOnEsc?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  contentRole?: "listbox" | "menu" | "dialog";
  className?: string;
  contentClassName?: string;
  /** Disable the generic vertical panel padding when a component owns its inner spacing. */
  contentPadding?: boolean;
  /** Sticky content rendered above the mobile drawer body, e.g. a search field. */
  mobileHeader?: ReactNode;
  offset?: number;
  minWidth?: number;
  viewportPadding?: number;
  /** Behavior when the page or a scroll ancestor moves while the panel is open. */
  scrollBehavior?: FloatingScrollBehavior;
}

export function DDropdown({
  trigger,
  children,
  placement = "bottom-start",
  matchWidth = false,
  onClose,
  closeOnItemClick = false,
  closeOnEsc = true,
  open: controlledOpen,
  onOpenChange,
  contentRole = "menu",
  className,
  contentClassName,
  contentPadding = true,
  mobileHeader,
  offset = 6,
  minWidth = 140,
  viewportPadding = 8,
  scrollBehavior = "reposition",
}: DropdownProps) {
  const referenceRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const isMobile = useIsMobileOverlay();
  const drawerMounted = usePresence(open && isMobile, 220);
  const shouldRender = isMobile ? drawerMounted : open;

  const setOpen = useCallback(
    (next: boolean | ((current: boolean) => boolean)) => {
      const resolved = typeof next === "function" ? next(open) : next;
      if (controlledOpen === undefined) setUncontrolledOpen(resolved);
      onOpenChange?.(resolved);
    },
    [controlledOpen, onOpenChange, open],
  );

  const close = useCallback(() => {
    if (!open) return;
    setOpen(false);
    onClose?.();
  }, [onClose, open, setOpen]);

  const { style, positioned } = useFloatingPosition({
    open: open && !isMobile,
    referenceRef,
    floatingRef,
    placement,
    matchWidth,
    offset,
    minWidth,
    viewportPadding,
    scrollBehavior,
    onRequestClose: close,
  });

  useEffect(() => {
    if (!isMobile || !drawerMounted) return;
    return lockDocumentScroll();
  }, [drawerMounted, isMobile]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !referenceRef.current?.contains(target) &&
        !floatingRef.current?.contains(target)
      )
        close();
    };
    const escape = (event: KeyboardEvent) => {
      if (closeOnEsc && event.key === "Escape") close();
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [close, closeOnEsc, open]);

  const context = useMemo(() => ({ close, open }), [close, open]);

  return (
    <DropdownContext.Provider value={context}>
      <div
        ref={referenceRef}
        data-ds-component="dropdown-trigger"
        className={cn("inline-block", matchWidth && "w-full", className)}
        onClick={(event) => {
          if (event.defaultPrevented) return;
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        onKeyDown={(event) => {
          if (event.defaultPrevented) return;
          if (event.key === "Enter" || event.key === " ") {
            const target = event.target as HTMLElement;
            if (target.tagName === "BUTTON" || target.tagName === "INPUT")
              return;
            event.preventDefault();
            event.stopPropagation();
            setOpen((value) => !value);
          }
        }}
      >
        {trigger({ open })}
      </div>
      {shouldRender && typeof document !== "undefined"
        ? createPortal(
            isMobile ? (
              <div
                data-ds-component="dropdown"
                data-ds-surface="drawer"
                data-state={open ? "open" : "closed"}
                className="fixed inset-0 z-9999 flex items-end justify-center overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  data-state={open ? "open" : "closed"}
                  className="ds-overlay-backdrop absolute inset-0 bg-slate-950/45 backdrop-blur-[1px]"
                  onMouseDown={(event) => {
                    if (event.target === event.currentTarget) close();
                  }}
                />
                <div
                  ref={floatingRef}
                  role={contentRole}
                  aria-modal={contentRole === "dialog" ? true : undefined}
                  tabIndex={-1}
                  data-ds-component="dropdown"
                  data-ds-surface="drawer"
                  data-state={open ? "open" : "closed"}
                  onClick={(event) => {
                    if (!closeOnItemClick) return;
                    const target = event.target as HTMLElement;
                    if (
                      target.closest(
                        "button, [role='option'], [role='menuitem'], a",
                      )
                    )
                      close();
                  }}
                  className="ds-drawer-panel relative z-10 flex max-h-[min(88dvh,calc(100dvh-16px))] w-full flex-col overflow-hidden rounded-t-2xl border-t border-(--color-border) bg-(--color-surface) pb-[max(12px,env(safe-area-inset-bottom))] shadow-(--shadow-lg) outline-none"
                >
                  <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-(--color-border)" />
                  {mobileHeader ? (
                    <div className="shrink-0 border-b border-(--color-border) p-2">
                      {mobileHeader}
                    </div>
                  ) : null}
                  <div
                    className={cn(
                      "min-h-0 flex-1 overscroll-contain",
                      contentPadding && "py-1",
                      contentClassName,
                    )}
                  >
                    {children}
                  </div>
                </div>
              </div>
            ) : (
              <div
                ref={floatingRef}
                role={contentRole}
                tabIndex={-1}
                style={style}
                data-ds-component="dropdown"
                data-ds-surface="floating"
                data-positioned={positioned ? "true" : "false"}
                data-scroll-behavior={scrollBehavior}
                onClick={(event) => {
                  if (!closeOnItemClick) return;
                  const target = event.target as HTMLElement;
                  if (
                    target.closest(
                      "button, [role='option'], [role='menuitem'], a",
                    )
                  )
                    close();
                }}
                className={cn(
                  "z-9999 min-w-35 overflow-hidden rounded-(--radius-panel) border border-(--color-border) bg-(--color-surface) shadow-(--shadow-lg) outline-none",
                  contentPadding && "py-1",
                  positioned && "animate-[dropdown-in_var(--motion-duration-fast)_var(--motion-ease-out)]",
                  contentClassName,
                )}
              >
                {children}
              </div>
            ),
            document.body,
          )
        : null}
    </DropdownContext.Provider>
  );
}

export type {
  FloatingPlacement,
  FloatingScrollBehavior,
} from "../internal/floating/use-floating-position";
