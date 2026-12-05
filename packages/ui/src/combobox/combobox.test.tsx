import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DAutocomplete } from "../autocomplete";
import { DLocalizationProvider } from "../localization";
import { DCombobox, type ComboboxValue } from "./combobox";

const originalMatchMedia = window.matchMedia;

const options = [
  { value: "react", label: "React" },
  { value: "next", label: "Next.js" },
  { value: "ts", label: "TypeScript" },
];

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

function English({ children }: { children: ReactNode }) {
  return <DLocalizationProvider locale="en">{children}</DLocalizationProvider>;
}

describe("DCombobox multi-select", () => {
  it("selects several options as removable chips", () => {
    function Example() {
      const [value, setValue] = useState<ComboboxValue[]>([]);
      return (
        <English>
          <DCombobox
            ariaLabel="Tech"
            value={value}
            onChange={setValue}
            options={options}
          />
        </English>
      );
    }

    render(<Example />);
    const input = screen.getByRole("combobox", { name: "Tech" });
    act(() => input.focus());

    fireEvent.click(screen.getByRole("option", { name: "React" }));
    fireEvent.click(screen.getByRole("option", { name: "TypeScript" }));

    expect(screen.getByRole("button", { name: "Remove React" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Remove TypeScript" }),
    ).toBeTruthy();
    expect(screen.getByRole("option", { name: "React" })).toBeTruthy();
    expect(
      screen.getByRole("option", { name: "React" }).getAttribute("aria-selected"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Remove React" }));
    expect(screen.queryByRole("button", { name: "Remove React" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "Remove TypeScript" }),
    ).toBeTruthy();
  });

  it("adds a typed value that does not exist yet", () => {
    const onChange = vi.fn();
    const onCreateOption = vi.fn();

    render(
      <English>
        <DCombobox
          ariaLabel="Tech"
          allowCreate
          onChange={onChange}
          onCreateOption={onCreateOption}
          options={options}
        />
      </English>,
    );

    const input = screen.getByRole("combobox", { name: "Tech" });
    act(() => input.focus());
    fireEvent.change(input, { target: { value: "Svelte" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onCreateOption).toHaveBeenCalledWith("Svelte");
    expect(onChange).toHaveBeenCalledWith(["Svelte"]);
    expect(screen.getByRole("button", { name: "Remove Svelte" })).toBeTruthy();
  });

  it("moves the search field into the mobile drawer", () => {
    mockMobileViewport();

    render(
      <English>
        <DCombobox ariaLabel="Tech" options={options} />
      </English>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tech" }));

    const search = screen.getByRole("combobox", { name: "Tech" });
    expect(search.getAttribute("placeholder")).toBe("Type to search...");
    expect(document.querySelector('[data-ds-surface="drawer"]')).toBeTruthy();

    fireEvent.change(search, { target: { value: "next" } });
    expect(screen.getByRole("option", { name: "Next.js" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "React" })).toBeNull();

    fireEvent.click(screen.getByRole("option", { name: "Next.js" }));
    fireEvent.click(screen.getByRole("button", { name: "Done" }));

    expect(screen.getByRole("button", { name: "Tech" }).textContent).toContain(
      "Next.js",
    );
  });
});

describe("DAutocomplete mobile", () => {
  it("shows the search field inside the drawer and keeps create-on-type", () => {
    mockMobileViewport();

    function Example() {
      const [value, setValue] = useState<string | number | null>(null);
      return (
        <English>
          <DAutocomplete
            ariaLabel="Tech"
            allowCreate
            value={value}
            onChange={setValue}
            options={options}
          />
        </English>
      );
    }

    render(<Example />);

    fireEvent.click(screen.getByRole("button", { name: "Tech" }));
    const search = screen.getByRole("combobox", { name: "Tech" });
    expect(search.getAttribute("placeholder")).toBe("Type to search...");

    fireEvent.change(search, { target: { value: "Vue" } });
    expect(
      screen.getByRole("button", { name: "Use “Vue”" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Use “Vue”" }));

    expect(screen.getByRole("button", { name: "Tech" }).textContent).toContain(
      "Vue",
    );
  });
});
