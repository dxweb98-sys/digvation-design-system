import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DDropdown } from "./dropdown";
import { DNotificationPanel } from "./notification-panel";
import { MobileDrawer } from "./internal/overlay/mobile-drawer";

const originalMatchMedia = window.matchMedia;
function setViewport(mobile: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: mobile && query === "(max-width: 639px)",
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  });
}
afterEach(() => {
  cleanup();
  document.body.style.cssText = "";
  Object.defineProperty(window, "matchMedia", { configurable: true, value: originalMatchMedia });
});

const surface = () => document.querySelector('[data-ds-surface="drawer"]');

describe("adaptive overlays on the shared MobileDrawer", () => {
  it("DDropdown is a bottom drawer on phones: keeps its role, locks scroll, and each dismissal calls onOpenChange once", () => {
    setViewport(true);
    const onOpenChange = vi.fn();
    render(
      <DDropdown open onOpenChange={onOpenChange} contentRole="menu" trigger={() => <button type="button">Menu</button>}>
        <button type="button" role="menuitem">Edit</button>
      </DDropdown>,
    );
    expect(surface()).toBeTruthy();
    expect(screen.getByRole("menu").className).toContain("ds-drawer-panel");
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.mouseDown(document.querySelector(".ds-overlay-backdrop") as HTMLElement);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    onOpenChange.mockClear();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("DDropdown stays an anchored floating panel on desktop, with no drawer and no scroll lock", () => {
    setViewport(false);
    render(
      <DDropdown open trigger={() => <button type="button">Menu</button>}>
        <button type="button" role="menuitem">Edit</button>
      </DDropdown>,
    );
    expect(surface()).toBeNull();
    expect(document.querySelector('[data-ds-surface="floating"]')).toBeTruthy();
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("DDropdown closes on item click in drawer mode, keeping the item callback", () => {
    setViewport(true);
    const onEdit = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <DDropdown open closeOnItemClick onOpenChange={onOpenChange} trigger={() => <button type="button">Menu</button>}>
        <button type="button" role="menuitem" onClick={onEdit}>Edit</button>
      </DDropdown>,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("DNotificationPanel is a labelled dialog drawer on phones and keeps its actions", () => {
    setViewport(true);
    const onClose = vi.fn();
    const onMarkRead = vi.fn();
    render(
      <DNotificationPanel
        open
        onClose={onClose}
        onMarkRead={onMarkRead}
        onMarkAllRead={vi.fn()}
        onDismiss={vi.fn()}
        title="Notifikasi"
        notifications={[{ id: "1", title: "Baru", message: "Pesan", type: "info", read: false, createdAt: new Date().toISOString() }]}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Notifikasi" });
    expect(dialog.className).toContain("ds-drawer-panel");
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.mouseDown(document.querySelector(".ds-overlay-backdrop") as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("MobileDrawer releases the scroll lock on unmount and exposes open/closed state", () => {
    const { rerender, unmount } = render(<MobileDrawer open onBackdropPress={vi.fn()} component="x">body</MobileDrawer>);
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<MobileDrawer open={false} onBackdropPress={vi.fn()} component="x">body</MobileDrawer>);
    expect(surface()?.getAttribute("data-state")).toBe("closed");
    unmount();
    expect(document.body.style.overflow).not.toBe("hidden");
  });
});
