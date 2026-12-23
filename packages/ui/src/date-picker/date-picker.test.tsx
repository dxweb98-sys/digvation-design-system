import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DDatePicker } from "./date-picker";

afterEach(cleanup);

function open() {
  const trigger = document.querySelector<HTMLElement>("button, input");
  fireEvent.click(trigger as HTMLElement);
}

describe("DDatePicker date-time footer", () => {
  it("keeps Apply in a footer outside the scrolling body and commits once", () => {
    const onChange = vi.fn();
    render(<DDatePicker variant="date-time" value="2026-12-05T10:30" onChange={onChange} />);
    open();

    const apply = screen.getByRole("button", { name: "Terapkan" });
    expect(apply.closest(".min-h-0.flex-1.overflow-y-auto")).toBeNull();
    expect(apply.closest(".shrink-0")).not.toBeNull();

    fireEvent.click(apply);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("2026-12-05T10:30");
  });

  it("does not commit on Cancel", () => {
    const onChange = vi.fn();
    render(<DDatePicker variant="date-time" value="2026-12-05T10:30" onChange={onChange} />);
    open();

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
