/** Helpers shared by the date pickers. Dates are ISO `YYYY-MM-DD` strings so comparing them is a string compare. */

export function isoDate(year: number, month: number, day: number) {
  return `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function toIso(date: Date) {
  return isoDate(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isoPart(value?: string) {
  return value?.split("T")[0] ?? "";
}

export interface DateBounds {
  minDate?: string;
  maxDate?: string;
  isDateDisabled?: (date: Date) => boolean;
}

export function isOutsideBounds(iso: string, { minDate, maxDate }: DateBounds) {
  const min = isoPart(minDate);
  const max = isoPart(maxDate);
  return Boolean((min && iso < min) || (max && iso > max));
}

/** A day is disabled by min/max or by the consumer predicate. */
export function isDayDisabled(date: Date, bounds: DateBounds) {
  return isOutsideBounds(toIso(date), bounds) || Boolean(bounds.isDateDisabled?.(date));
}

/** A month is disabled only when EVERY day in it is outside min/max (the predicate is not evaluated here). */
export function isMonthDisabled(year: number, month: number, bounds: DateBounds) {
  const min = isoPart(bounds.minDate);
  const max = isoPart(bounds.maxDate);
  const first = isoDate(year, month, 1);
  const last = isoDate(year, month, new Date(year, month + 1, 0).getDate());
  return Boolean((min && last < min) || (max && first > max));
}

export function isYearDisabled(year: number, bounds: DateBounds) {
  const min = isoPart(bounds.minDate);
  const max = isoPart(bounds.maxDate);
  return Boolean((min && isoDate(year, 11, 31) < min) || (max && isoDate(year, 0, 1) > max));
}
