import type { SVGProps } from "react";

export type DeltaDirection = "up" | "down" | "flat";

/**
 * Small vector triangle for trend deltas (up / down) or a dash when flat or when there is no comparison.
 * Always decorative: the direction must also be in the accessible text next to it.
 */
export function DeltaIcon({ direction, size = 10, ...props }: { direction: DeltaDirection; size?: number } & Omit<SVGProps<SVGSVGElement>, "direction">) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} aria-hidden="true" focusable="false" data-delta-icon={direction} className="inline-block shrink-0" {...props}>
      {direction === "flat" ? (
        <rect x="2" y="5" width="8" height="2" rx="1" fill="currentColor" />
      ) : (
        <path d={direction === "up" ? "M6 2 11 10H1Z" : "M6 10 11 2H1Z"} fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      )}
    </svg>
  );
}
