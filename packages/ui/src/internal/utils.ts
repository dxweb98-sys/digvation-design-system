import type { ChangeEvent } from "react";

/** Loose equality for option values (string | number | null | undefined). */
export function sameValue(
  left: string | number | null | undefined,
  right: string | number | null | undefined,
) {
  return String(left ?? "") === String(right ?? "");
}

/** Minimal synthetic change event used by controlled text controls. */
export function eventWithValue<T extends HTMLInputElement | HTMLTextAreaElement>(
  value: string,
): ChangeEvent<T> {
  return {
    target: { value },
    currentTarget: { value },
  } as ChangeEvent<T>;
}
