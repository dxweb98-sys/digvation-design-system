import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DBadge } from "./badge";

afterEach(cleanup);

describe("DBadge soft tone", () => {
  it.each([
    ["success", "success"],
    ["warning", "warning"],
    ["danger", "danger"],
    ["info", "info"],
    ["default", "neutral"],
  ] as const)("renders the %s soft surface, text token and dot with a label", (variant, token) => {
    render(<DBadge variant={variant} tone="soft" dot>Status label</DBadge>);
    const badge = screen.getByText("Status label");
    expect(badge.dataset.tone).toBe("soft");
    expect(badge.className).toContain(`--color-${token}-soft)`);
    expect(badge.className).toContain(`--color-${token}-soft-text)`);
    const dot = badge.querySelector("span");
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
    expect(dot?.className).not.toContain("bg-current");
  });

  it("keeps the original tint look by default and for variants without a soft tone", () => {
    render(
      <>
        <DBadge variant="success">Tint</DBadge>
        <DBadge variant="outline" tone="soft">Outline</DBadge>
      </>,
    );
    expect(screen.getByText("Tint").className).toContain("--color-success)]/10");
    expect(screen.getByText("Tint").dataset.tone).toBeUndefined();
    expect(screen.getByText("Outline").className).toContain("border");
  });
});
