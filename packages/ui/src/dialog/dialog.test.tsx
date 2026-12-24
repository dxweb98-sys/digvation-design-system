import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DDialog } from "./dialog";

afterEach(cleanup);

describe("DDialog", () => {
  it("contains focus and restores it after close", () => {
    const onClose = vi.fn();
    const { rerender } = render(<button type="button">Open dialog</button>);

    const opener = screen.getByRole("button", { name: "Open dialog" });
    opener.focus();

    rerender(
      <>
        <button type="button">Open dialog</button>
        <DDialog open onClose={onClose} ariaLabel="Example dialog">
          <button type="button">First action</button>
          <button type="button">Last action</button>
        </DDialog>
      </>,
    );

    const dialog = screen.getByRole("dialog", { name: "Example dialog" });
    expect(document.activeElement).toBe(dialog);

    const lastAction = screen.getByRole("button", { name: "Last action" });
    lastAction.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Tutup dialog" }),
    );

    rerender(
      <>
        <button type="button">Open dialog</button>
        <DDialog open={false} onClose={onClose} ariaLabel="Example dialog">
          <button type="button">First action</button>
        </DDialog>
      </>,
    );

    expect(document.activeElement).toBe(opener);
  });

  it("only dismisses through enabled dismissal options", () => {
    const onClose = vi.fn();
    render(
      <DDialog
        open
        onClose={onClose}
        ariaLabel="Dismissible dialog"
        closeOnEscape
        closeOnOverlay
      >
        <button type="button">Action</button>
      </DDialog>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.mouseDown(
      screen.getByRole("dialog").parentElement as HTMLElement,
    );
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  describe("exit lifecycle", () => {
    const dialogNode = () => document.querySelector('[data-ds-component="dialog"]');
    const sheet = (open: boolean) => (
      <DDialog open={open} onClose={() => {}} title="Title" footer={<button type="button">Save</button>}>
        body
      </DDialog>
    );

    it("stays mounted during exit and unmounts on the panel's animationend", () => {
      vi.useFakeTimers();
      const { rerender } = render(sheet(true));
      rerender(sheet(false));
      act(() => void vi.advanceTimersByTime(300));
      expect(dialogNode()?.getAttribute("data-state")).toBe("closed");
      fireEvent.animationEnd(dialogNode()!.firstElementChild!);
      expect(dialogNode()).not.toBeNull();
      fireEvent.animationEnd(dialogNode()!);
      expect(dialogNode()).toBeNull();
      vi.useRealTimers();
    });

    it("ignores animationend while open and falls back to a timer when no animation runs", () => {
      vi.useFakeTimers();
      const { rerender } = render(sheet(true));
      fireEvent.animationEnd(dialogNode()!);
      expect(dialogNode()).not.toBeNull();
      rerender(sheet(false));
      act(() => void vi.advanceTimersByTime(399));
      expect(dialogNode()).not.toBeNull();
      act(() => void vi.advanceTimersByTime(2));
      expect(dialogNode()).toBeNull();
      vi.useRealTimers();
    });

    it("renders one header with one title and one close button", () => {
      render(sheet(true));
      expect(screen.getAllByRole("heading")).toHaveLength(1);
      expect(screen.getAllByRole("button", { name: /close|tutup/i })).toHaveLength(1);
    });
  });
});
