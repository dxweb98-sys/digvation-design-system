import { useEffect, useRef, useState } from "react";
import { cn } from "../cn";

export interface NumberTickerProps {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  animateOnMount?: boolean;
  className?: string;
}

export function useAnimatedNumber(value: number, duration = 600, animateOnMount = true) {
  const [shown, setShown] = useState(animateOnMount ? 0 : value);
  const from = useRef(shown);
  useEffect(() => {
    const instant = !Number.isFinite(value) || typeof requestAnimationFrame !== "function" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (instant) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const origin = from.current;
    let id = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      from.current = origin + (value - origin) * (1 - (1 - p) ** 3);
      setShown(from.current);
      if (p < 1) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [value, duration]);
  return shown;
}

export function DNumberTicker({ value, format = String, duration, animateOnMount = true, className }: NumberTickerProps) {
  const shown = useAnimatedNumber(value, duration, animateOnMount);
  return (
    <span data-ds-component="number-ticker" className={cn("tabular-nums", className)}>
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden="true">{format(Number.isInteger(value) ? Math.round(shown) : shown)}</span>
    </span>
  );
}
