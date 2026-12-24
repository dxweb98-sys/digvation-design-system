import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DNumberStepper, stepNumberString, type NumberStepperProps } from "./number-stepper";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function Harness({ initial = "1", ...props }: { initial?: string } & Partial<NumberStepperProps>) {
  const [value, setValue] = useState(initial);
  return <DNumberStepper aria-label="Jumlah" value={value} onValueChange={setValue} {...props} />;
}
const input = () => screen.getByLabelText("Jumlah") as HTMLInputElement;
const plus = () => screen.getByRole("button", { name: "Tambah" }) as HTMLButtonElement;
const minus = () => screen.getByRole("button", { name: "Kurangi" }) as HTMLButtonElement;

describe("stepNumberString", () => {
  it("steps decimal strings without float drift and respects bounds", () => {
    expect(stepNumberString("0.1", 1, 0.2, 0)).toBe("0.3");
    expect(stepNumberString("1.10", 1, 1, 0)).toBe("2.1");
    expect(stepNumberString("", 1, 1, 0)).toBe("1");
    expect(stepNumberString("0", -1, 1, 0)).toBe("0");
    expect(stepNumberString("9", 1, 5, 0, 10)).toBe("10");
  });
});

describe("DNumberStepper", () => {
  it("steps with the buttons, keeps the value a string and stops at min and max", () => {
    render(<Harness initial="1" min={1} max={3} />);
    expect(minus().disabled).toBe(true);
    fireEvent.pointerDown(plus(), { button: 0 });
    fireEvent.pointerUp(plus());
    expect(input().value).toBe("2");
    fireEvent.pointerDown(plus(), { button: 0 });
    fireEvent.pointerUp(plus());
    expect(input().value).toBe("3");
    expect(plus().disabled).toBe(true);
    expect(minus().disabled).toBe(false);
  });

  it("repeats while a button is held and stops on release", () => {
    render(<Harness initial="0" max={100} />);
    fireEvent.pointerDown(plus(), { button: 0 });
    expect(input().value).toBe("1");
    act(() => void vi.advanceTimersByTime(400 + 80 * 3));
    expect(input().value).toBe("4");
    fireEvent.pointerUp(plus());
    act(() => void vi.advanceTimersByTime(500));
    expect(input().value).toBe("4");
  });

  it("steps with the keyboard: arrow keys on the field and Enter on a button, exactly once", () => {
    render(<Harness initial="5" />);
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(input().value).toBe("6");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(input().value).toBe("4");
    fireEvent.click(plus(), { detail: 0 });
    expect(input().value).toBe("5");
    fireEvent.click(plus(), { detail: 1 });
    expect(input().value).toBe("5");
  });

  it("keeps typing allowed, honours integer and clamps a typed value on blur", () => {
    render(<Harness initial="1" integer max={10} />);
    fireEvent.change(input(), { target: { value: "2.5" } });
    expect(input().value).toBe("25");
    fireEvent.blur(input());
    expect(input().value).toBe("10");
  });

  it("disables everything, shows an error and has 44px touch targets", () => {
    const { rerender } = render(<Harness initial="2" disabled />);
    expect(plus().disabled).toBe(true);
    expect(minus().disabled).toBe(true);
    expect(input().disabled).toBe(true);
    cleanup();
    render(<Harness initial="2" error="Stok tidak cukup" />);
    expect(screen.getByText("Stok tidak cukup")).toBeTruthy();
    expect(input().getAttribute("aria-invalid")).toBe("true");
    expect(plus().className).toContain("size-11");
    void rerender;
  });
});
