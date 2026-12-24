import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DSheet } from "./sheet";

afterEach(cleanup);

describe("DSheet", () => {
  it("is a modal dialog with title, description, scrollable body, sticky footer and a handle", () => {
    const { container } = render(
      <DSheet open onClose={vi.fn()} title="Filter" description="Pilih filter" footer={<button type="button">Terapkan</button>}>
        <p>Isi</p>
      </DSheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "Filter" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.className).toContain("ds-drawer-panel");
    expect(screen.getByText("Pilih filter")).toBeTruthy();
    expect(dialog.querySelector("[data-ds-part='sheet-body']")?.className).toContain("overflow-y-auto");
    expect(dialog.querySelector("[data-ds-part='sheet-footer']")?.textContent).toBe("Terapkan");
    expect(dialog.querySelector("[aria-hidden='true']")).toBeTruthy();
    expect(container.innerHTML).toBe("");
  });

  it("omits the handle on request and keeps safe-area padding on the footer", () => {
    render(<DSheet open onClose={vi.fn()} title="A" handle={false} footer={<span>f</span>}>x</DSheet>);
    const dialog = screen.getByRole("dialog");
    expect(dialog.querySelector(".rounded-full")).toBeNull();
    expect(dialog.querySelector("[data-ds-part='sheet-footer']")?.className).toContain("env(safe-area-inset-bottom)");
  });

  it("closes on Escape, backdrop press and the close button, and each can be switched off", () => {
    const onClose = vi.fn();
    const { rerender } = render(<DSheet open onClose={onClose} title="A">x</DSheet>);
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.mouseDown(screen.getByRole("dialog").parentElement as HTMLElement);
    fireEvent.click(screen.getByRole("button", { name: "Tutup dialog" }));
    expect(onClose).toHaveBeenCalledTimes(3);
    onClose.mockClear();
    rerender(<DSheet open onClose={onClose} title="A" closeOnEscape={false} closeOnOverlay={false} showClose={false}>x</DSheet>);
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.mouseDown(screen.getByRole("dialog").parentElement as HTMLElement);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Tutup dialog" })).toBeNull();
  });

  it("locks page scroll, traps and restores focus, and stays mounted for the exit animation", () => {
    vi.useFakeTimers();
    const { rerender } = render(<button type="button">Buka</button>);
    const opener = screen.getByRole("button", { name: "Buka" });
    opener.focus();
    rerender(<><button type="button">Buka</button><DSheet open onClose={vi.fn()} title="A"><button type="button">Dalam</button></DSheet></>);
    const dialog = screen.getByRole("dialog");
    expect(document.activeElement).toBe(dialog);
    expect(document.body.style.overflow).toBe("hidden");
    screen.getByRole("button", { name: "Dalam" }).focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Tutup dialog" }));

    rerender(<><button type="button">Buka</button><DSheet open={false} onClose={vi.fn()} title="A"><button type="button">Dalam</button></DSheet></>);
    expect(screen.getByRole("dialog").getAttribute("data-state")).toBe("closed");
    expect(document.activeElement).toBe(opener);
    act(() => void vi.advanceTimersByTime(450));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).not.toBe("hidden");
    vi.useRealTimers();
  });
});
