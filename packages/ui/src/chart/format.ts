export interface CompactFormatOptions {
  /** ISO 4217 code, e.g. "IDR". Omit for plain numbers. */
  currency?: string;
  /** BCP 47 locale from the business setting. `id*` uses rb/jt/M/T, anything else K/M/B/T. */
  locale?: string;
}

const ID_UNITS = ["", "rb", "jt", "M", "T"] as const;
const EN_UNITS = ["", "K", "M", "B", "T"] as const;

function currencySymbol(currency: string | undefined, locale: string): string {
  if (!currency) return "";
  if (currency === "IDR") return "Rp";
  try {
    const part = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" })
      .formatToParts(0)
      .find((p) => p.type === "currency");
    return part?.value ?? currency;
  } catch {
    return currency;
  }
}

/** Rounds to 3 significant digits and trims trailing zeros: 3.402 -> 3.4, 1.24 -> 1.24, 850 -> 850. */
function roundSignificant(n: number): number {
  if (n === 0) return 0;
  const digits = Math.floor(Math.log10(Math.abs(n))) + 1;
  const factor = 10 ** (3 - digits);
  return Math.round(n * factor) / factor;
}

/**
 * Compact currency/number text for charts, axes, legends and stat cards.
 * `formatCompactCurrency(3402150, { currency: "IDR", locale: "id-ID" })` -> `Rp 3,4 jt`.
 * Use {@link formatFullCurrency} for tooltips and accessible text.
 */
export function formatCompactCurrency(value: number, options: CompactFormatOptions = {}): string {
  const locale = options.locale ?? "id-ID";
  const indonesian = locale.toLowerCase().startsWith("id");
  const units = indonesian ? ID_UNITS : EN_UNITS;
  const symbol = currencySymbol(options.currency, locale);
  if (!Number.isFinite(value)) return "-";
  const sign = value < 0 ? "-" : "";
  const abs0 = Math.abs(value);
  let unit = 0;
  while (unit < units.length - 1 && abs0 >= 1000 ** (unit + 1)) unit += 1;
  let mantissa = roundSignificant(abs0 / 1000 ** unit);
  if (mantissa >= 1000 && unit < units.length - 1) {
    unit += 1;
    mantissa = roundSignificant(abs0 / 1000 ** unit);
  }
  const abs = mantissa;
  const number = new Intl.NumberFormat(indonesian ? "id-ID" : locale, { maximumFractionDigits: 2 }).format(abs);
  const unitText = units[unit];
  const body = `${number}${unitText ? (indonesian ? ` ${unitText}` : unitText) : ""}`;
  if (!symbol) return `${sign}${body}`;
  return indonesian || symbol.length > 1 ? `${sign}${symbol} ${body}` : `${sign}${symbol}${body}`;
}

/** Full precise value for tooltips and accessible text: `Rp 3.402.150`. */
export function formatFullCurrency(value: number, options: CompactFormatOptions = {}): string {
  const locale = options.locale ?? "id-ID";
  if (!Number.isFinite(value)) return "-";
  if (!options.currency) return new Intl.NumberFormat(locale).format(value);
  const symbol = currencySymbol(options.currency, locale);
  const number = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: options.currency,
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(value)
    .filter((p) => p.type !== "currency" && p.type !== "literal")
    .map((p) => p.value)
    .join("");
  return `${symbol} ${number}`.replace(/\u00a0/g, " ");
}
