import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DFilterBar } from "./filter-bar";

afterEach(cleanup);

describe("DFilterBar", () => {
  it("is a layout-only labelled group that renders consumer controls", () => {
    render(
      <DFilterBar aria-label="Filters" className="extra">
        <button type="button">Own control</button>
      </DFilterBar>,
    );
    const group = screen.getByRole("group", { name: "Filters" });
    expect(group.className).toContain("grid-cols-1");
    expect(group.className).toContain("sm:grid-cols-2");
    expect(group.className).toContain("lg:flex-wrap");
    expect(group.className).toContain("extra");
    expect(screen.getByRole("button", { name: "Own control" })).toBeTruthy();
  });
});
