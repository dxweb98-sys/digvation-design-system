import { describe, expect, it } from "vitest";
import { formatCompactCurrency, formatFullCurrency } from "./format";

const id = { currency: "IDR", locale: "id-ID" };
const en = { currency: "USD", locale: "en-US" };

describe("formatCompactCurrency", () => {
  it("uses rb / jt / M / T with a decimal comma for Indonesian", () => {
    expect(formatCompactCurrency(850_000, id)).toBe("Rp 850 rb");
    expect(formatCompactCurrency(3_402_150, id)).toBe("Rp 3,4 jt");
    expect(formatCompactCurrency(1_240_000, id)).toBe("Rp 1,24 jt");
    expect(formatCompactCurrency(2_500_000_000, id)).toBe("Rp 2,5 M");
    expect(formatCompactCurrency(4_000_000_000_000, id)).toBe("Rp 4 T");
  });
  it("uses K / M / B / T for English locales", () => {
    expect(formatCompactCurrency(850_000, en)).toBe("$850K");
    expect(formatCompactCurrency(3_402_150, en)).toBe("$3.4M");
    expect(formatCompactCurrency(2_500_000_000, en)).toBe("$2.5B");
  });
  it("keeps small numbers whole, handles zero, negatives and rounding up to the next unit", () => {
    expect(formatCompactCurrency(0, id)).toBe("Rp 0");
    expect(formatCompactCurrency(950, id)).toBe("Rp 950");
    expect(formatCompactCurrency(-1_500_000, id)).toBe("-Rp 1,5 jt");
    expect(formatCompactCurrency(999_960, id)).toBe("Rp 1 jt");
  });
  it("formats plain numbers without a currency", () => {
    expect(formatCompactCurrency(12_500, { locale: "id-ID" })).toBe("12,5 rb");
  });
});

describe("formatFullCurrency", () => {
  it("returns the precise value for tooltips and accessible text", () => {
    expect(formatFullCurrency(3_402_150, id)).toBe("Rp 3.402.150");
    expect(formatFullCurrency(1234.5, en)).toBe("$ 1,234.50");
  });
});
