import { useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";

import { cn } from "../cn";
import { CheckIcon, XIcon } from "../internal/icons";
import {
  useFloatingPosition,
  type FloatingScrollBehavior,
} from "../internal/floating/use-floating-position";
import {
  useIsMobileOverlay,
  usePresence,
} from "../internal/overlay/use-overlay";
import { lockDocumentScroll } from "../internal/scroll-lock";
import { useDLocalization } from "../localization";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: string;
}

export interface NotificationPanelProps {
  notifications: readonly NotificationItem[];
  open: boolean;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
  /** Element that the panel is positioned against. Strongly recommended. */
  anchorRef?: RefObject<HTMLElement | null>;
  title?: string;
  emptyMessage?: string;
  className?: string;
  offset?: number;
  scrollBehavior?: FloatingScrollBehavior;
}

const dotClass: Record<NotificationItem["type"], string> = {
  info: "bg-[var(--color-info)]",
  success: "bg-[var(--color-success)]",
  warning: "bg-[var(--color-warning)]",
  error: "bg-[var(--color-danger)]",
};

const iconButtonClass =
  "cursor-pointer grid size-8 appearance-none place-items-center rounded-lg border-0 bg-transparent p-0 text-[var(--color-text-muted)] shadow-none outline-none transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-focus)]/25";

export function DNotificationPanel({
  notifications,
  open,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  anchorRef,
  title,
  emptyMessage,
  className,
  offset = 8,
  scrollBehavior = "reposition",
}: NotificationPanelProps) {
  const { t } = useDLocalization();
  const resolvedTitle = title ?? t("notification.title");
  const resolvedEmptyMessage = emptyMessage ?? t("notification.empty");
  const floatingRef = useRef<HTMLDivElement>(null);
  const emptyReference = useRef<HTMLElement | null>(null);
  const referenceRef = anchorRef ?? emptyReference;
  const hasAnchor = Boolean(anchorRef);
  const isMobile = useIsMobileOverlay();
  const drawerMounted = usePresence(open && isMobile, 220);
  const { style, positioned } = useFloatingPosition({
    open: open && hasAnchor && !isMobile,
    referenceRef,
    floatingRef,
    placement: "bottom-end",
    matchWidth: false,
    minWidth: 320,
    offset,
    scrollBehavior,
    onRequestClose: onClose,
  });

  useEffect(() => {
    if (!isMobile || !drawerMounted) return;
    return lockDocumentScroll();
  }, [drawerMounted, isMobile]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        floatingRef.current?.contains(target) ||
        anchorRef?.current?.contains(target)
      )
        return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [anchorRef, onClose, open]);

  const shouldRender = isMobile ? drawerMounted : open;
  if (!shouldRender || typeof document === "undefined") return null;

  const unread = notifications.filter((item) => !item.read).length;
  const fallbackStyle = {
    position: "fixed" as const,
    top: 72,
    right: 24,
    zIndex: 9999,
    visibility: "visible" as const,
  };

  const panelContent = (
    <>
      <div className="flex min-h-12 items-center justify-between border-b border-(--color-border) px-4 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-semibold text-(--color-text)">
            {resolvedTitle}
          </span>
          {unread > 0 ? (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-(--color-brand) px-1.5 text-[10px] font-bold text-(--color-brand-foreground)">
              {unread}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {unread > 0 ? (
            <button
              type="button"
              aria-label={t("notification.markAllRead")}
              onClick={onMarkAllRead}
              className={iconButtonClass}
            >
              <CheckIcon size={15} />
            </button>
          ) : null}
          <button
            type="button"
            aria-label={t("notification.close")}
            onClick={onClose}
            className={iconButtonClass}
          >
            <XIcon size={15} />
          </button>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-col gap-1.5 overflow-y-auto overscroll-contain p-2",
          isMobile ? "max-h-[60dvh]" : "max-h-[min(24rem,60vh)]",
        )}
      >
        {notifications.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-(--color-text-muted)">
            {resolvedEmptyMessage}
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={cn(
                "group flex items-start gap-1 rounded-(--radius-menu-item) px-1 py-0.5 transition-colors hover:bg-(--color-surface-muted)/65",
                !item.read && "bg-(--color-brand)/5",
              )}
            >
              <button
                type="button"
                onClick={() => onMarkRead(item.id)}
                className="cursor-pointer flex min-w-0 flex-1 appearance-none items-start gap-3 rounded-(--radius-menu-item) border-0 bg-transparent px-2 py-2 text-left shadow-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-focus)/25"
              >
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    !item.read ? dotClass[item.type] : "bg-transparent",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-(--color-text)">
                    {item.title}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-(--color-text-muted)">
                    {item.message}
                  </span>
                  <span className="mt-1 block text-[10px] text-(--color-text-muted)/70">
                    {item.createdAt}
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-label={t("notification.dismiss", { title: item.title })}
                onClick={() => onDismiss(item.id)}
                className="cursor-pointer mt-1 grid size-7 shrink-0 appearance-none place-items-center rounded-md border-0 bg-transparent p-0 text-(--color-text-muted)/55 opacity-65 shadow-none outline-none transition-colors hover:bg-red-200 hover:text-red-400 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-focus)/25 group-hover:opacity-100"
              >
                <XIcon size={13} />
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );

  return createPortal(
    isMobile ? (
      <div
        data-ds-component="notification-panel"
        data-ds-surface="drawer"
        data-state={open ? "open" : "closed"}
        className="fixed inset-0 z-9999 flex items-end justify-center overflow-hidden"
      >
        <div
          aria-hidden="true"
          data-state={open ? "open" : "closed"}
          className="ds-overlay-backdrop absolute inset-0 bg-slate-950/45 backdrop-blur-[1px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        />
        <div
          ref={floatingRef}
          role="dialog"
          aria-label={resolvedTitle}
          data-ds-component="notification-panel"
          data-ds-surface="drawer"
          data-state={open ? "open" : "closed"}
          className={cn(
            "ds-drawer-panel relative z-10 flex max-h-[min(88dvh,calc(100dvh-16px))] w-full flex-col overflow-hidden rounded-t-2xl border-t border-(--color-border) bg-(--color-surface) pb-[max(12px,env(safe-area-inset-bottom))] shadow-(--shadow-lg)",
            className,
          )}
        >
          <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-(--color-border)" />
          {panelContent}
        </div>
      </div>
    ) : (
      <div
        ref={floatingRef}
        role="dialog"
        aria-label={resolvedTitle}
        data-ds-component="notification-panel"
        data-ds-surface="floating"
        data-positioned={
          hasAnchor ? (positioned ? "true" : "false") : "fallback"
        }
        data-scroll-behavior={scrollBehavior}
        style={hasAnchor ? style : fallbackStyle}
        className={cn(
          "w-[min(24rem,calc(100vw-16px))] overflow-hidden rounded-(--radius-panel) border border-(--color-border) bg-(--color-surface) shadow-(--shadow-lg)",
          hasAnchor && positioned && "animate-[dropdown-in_var(--motion-duration-fast)_var(--motion-ease-out)]",
          className,
        )}
      >
        {panelContent}
      </div>
    ),
    document.body,
  );
}
