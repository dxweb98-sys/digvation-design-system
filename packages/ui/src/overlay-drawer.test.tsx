import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DDialog } from "./dialog";
import { DSelect } from "./select";

const originalMatchMedia = window.matchMedia;

function mockMobileViewport() {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === "(max-width: 639px)",
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

afterEach(() => {
  cleanup();
  document.body.style.cssText = "";
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: originalMatchMedia,
  });
});

describe("responsive overlay drawers", () => {
  it("renders mobile select content as a drawer and animates it out before unmounting", async () => {
    mockMobileViewport();
    render(
      <DSelect
        aria-label="Status"
        options={[
          { label: "Active", value: "active" },
          { label: "Draft", value: "draft" },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Status" }));

    await waitFor(() =>
      expect(document.querySelector('[data-ds-surface="drawer"]')).toBeTruthy(),
    );
    expect(screen.getByRole("listbox")).toBeTruthy();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(document, { key: "Escape" });

    // Kept mounted while the drawer-out animation runs.
    expect(screen.getByRole("listbox")).toBeTruthy();
    await act(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 260));
    });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("exposes open/closed state for dialog motion", () => {
    const { rerender } = render(
      <DDialog open onClose={() => {}} title="Drawer dialog">
        Content
      </DDialog>,
    );
    const panel = document.querySelector('[data-ds-component="dialog"]');
    expect(panel?.getAttribute("data-state")).toBe("open");
    expect(panel?.className).toContain("ds-modal-panel");

    rerender(
      <DDialog open={false} onClose={() => {}} title="Drawer dialog">
        Content
      </DDialog>,
    );
    expect(
      document
        .querySelector('[data-ds-component="dialog"]')
        ?.getAttribute("data-state"),
    ).toBe("closed");
  });
});
