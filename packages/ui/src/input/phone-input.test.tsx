import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DPhoneInput, normalizePhoneNumber, PHONE_COUNTRIES } from "./input";

afterEach(cleanup);

describe("normalizePhoneNumber", () => {
  it.each([
    ["81122334455", "81122334455"],
    ["081122334455", "81122334455"],
    ["+6281122334455", "81122334455"],
    ["62 811-2233-4455", "81122334455"],
    ["6281122334455", "81122334455"],
    ["+62 0811 2233 4455", "81122334455"],
    ["(0811) 2233-4455", "81122334455"],
    ["abc", ""],
    ["", ""],
  ])("+62: %s -> %s", (raw, expected) => {
    expect(normalizePhoneNumber(raw)).toBe(expected);
  });

  it("does not strip a short national number that starts with the country digits", () => {
    expect(normalizePhoneNumber("65123456", { countryCode: "+65" })).toBe("65123456");
    expect(normalizePhoneNumber("+65 6512 3456", { countryCode: "+65" })).toBe("65123456");
  });

  it("never allows a leading zero, for any country, and honours maxDigits", () => {
    expect(normalizePhoneNumber("0123456789", { countryCode: "+60" })).toBe("123456789");
    expect(normalizePhoneNumber("0123456789", { countryCode: "+65" })).toBe("123456789");
    expect(normalizePhoneNumber("000811", { countryCode: "+62" })).toBe("811");
    expect(normalizePhoneNumber("0")).toBe("");
    expect(normalizePhoneNumber("81122334455", { maxDigits: 5 })).toBe("81122");
  });
});

function Harness({ onCountry, countries }: { onCountry?: (code: string) => void; countries?: typeof PHONE_COUNTRIES }) {
  const [value, setValue] = useState("");
  return <DPhoneInput label="Nomor telepon" value={value} onValueChange={setValue} onCountryCodeChange={onCountry} countries={countries} />;
}

const field = () => screen.getByLabelText("Nomor telepon") as HTMLInputElement;

describe("DPhoneInput", () => {
  it("uses tel semantics and a numeric keyboard", () => {
    render(<Harness />);
    expect(field().type).toBe("tel");
    expect(field().inputMode).toBe("numeric");
    expect(field().autocomplete).toBe("tel-national");
  });

  it("ignores a typed leading 0", () => {
    render(<Harness />);
    fireEvent.change(field(), { target: { value: "0" } });
    expect(field().value).toBe("");
    fireEvent.change(field(), { target: { value: "08" } });
    expect(field().value).toBe("8");
  });

  it("normalizes typing and pasting into the editable digits", () => {
    render(<Harness />);
    fireEvent.change(field(), { target: { value: "0811-2233 4455" } });
    expect(field().value).toBe("81122334455");
    fireEvent.change(field(), { target: { value: "+6281122334455" } });
    expect(field().value).toBe("81122334455");
  });

  it("lets the user pick one of a few countries from the shared dropdown and applies that country's rules", () => {
    const onCountry = vi.fn();
    render(<Harness onCountry={onCountry} />);
    const trigger = screen.getByRole("button", { name: "Kode negara" });
    expect(trigger.textContent).toBe("+62");
    fireEvent.click(trigger);
    expect(screen.getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual([
      "Indonesia+62",
      "Malaysia+60",
      "Singapore+65",
      "Australia+61",
    ]);
    fireEvent.click(screen.getByRole("menuitemradio", { name: /Singapore/ }));
    expect(onCountry).toHaveBeenCalledWith("+65");
    expect(screen.getByRole("button", { name: "Kode negara" }).textContent).toBe("+65");
    fireEvent.change(field(), { target: { value: "65123456" } });
    expect(field().value).toBe("65123456");
  });

  it("shows a flag with the code, a plain prefix for a single country, and disables the picker with the field", () => {
    const { container, unmount } = render(<Harness countries={[PHONE_COUNTRIES[0]!]} />);
    expect(screen.queryByRole("button", { name: "Kode negara" })).toBeNull();
    expect(screen.getByText("+62")).toBeTruthy();
    expect(container.querySelector("svg[viewBox='0 0 30 20']")).not.toBeNull();
    unmount();
    render(<DPhoneInput label="Nomor telepon" value="" onValueChange={() => {}} disabled />);
    expect((screen.getByRole("button", { name: "Kode negara" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("marks the selected country and shows every country flag in the menu", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Kode negara" }));
    const items = screen.getAllByRole("menuitemradio");
    expect(items.map((item) => item.getAttribute("aria-checked"))).toEqual(["true", "false", "false", "false"]);
    expect(items.every((item) => item.querySelector("svg[viewBox='0 0 30 20']"))).toBe(true);
  });

  it("shows label, hint and error like other fields", () => {
    render(<DPhoneInput label="Nomor telepon" value="" onValueChange={() => {}} hint="Tanpa 0" error="Wajib diisi" />);
    expect(screen.getByText("Wajib diisi")).toBeTruthy();
    expect(field().getAttribute("aria-invalid")).toBe("true");
  });
});
