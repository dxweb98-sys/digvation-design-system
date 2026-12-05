import { useEffect, useState } from "react";

/** Matches the Tailwind `sm` breakpoint used by the component surfaces. */
export const MOBILE_OVERLAY_QUERY = "(max-width: 639px)";

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }

    // Safari < 14 fallback.
    media.addListener(update);
    return () => media.removeListener(update);
  }, [query]);

  return matches;
}

export function useIsMobileOverlay() {
  return useMediaQuery(MOBILE_OVERLAY_QUERY);
}

/**
 * Keeps an overlay mounted long enough for its exit animation to finish.
 * Returns `true` while open and during the exit window.
 */
export function usePresence(open: boolean, exitMs = 220) {
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;

    const timer = window.setTimeout(() => setMounted(false), exitMs);
    return () => window.clearTimeout(timer);
  }, [exitMs, mounted, open]);

  return mounted;
}
