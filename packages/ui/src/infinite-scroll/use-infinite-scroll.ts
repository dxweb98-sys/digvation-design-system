import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export interface InfiniteScrollOptions {
  /** Observe only while true, e.g. `hasNextPage && !isFetchingNextPage`. */
  enabled: boolean;
  /** Called once each time the sentinel becomes visible while enabled. The consumer owns the data. */
  onLoadMore: () => void;
  /** Scroll container (element or ref). Default: the browser viewport. */
  root?: Element | RefObject<Element | null> | null;
  /** Prefetch distance, e.g. "200px 0px". */
  rootMargin?: string;
  threshold?: number;
}

/**
 * Fires `onLoadMore` when a sentinel element nears the end of a list. Uses the native IntersectionObserver only;
 * where it is missing (old browser, SSR, jsdom) nothing is observed, so keep a manual "load more" button as a fallback.
 * Duplicate guard: after a trigger it stays quiet until `enabled` turns off and on again or the sentinel leaves view.
 */
export function useDInfiniteScroll({ enabled, onLoadMore, root, rootMargin = "200px 0px", threshold = 0 }: InfiniteScrollOptions) {
  const [sentinel, setSentinel] = useState<Element | null>(null);
  const latest = useRef(onLoadMore);
  latest.current = onLoadMore;
  const sentinelRef = useCallback((node: Element | null) => setSentinel(node), []);

  useEffect(() => {
    if (!enabled || !sentinel || typeof IntersectionObserver === "undefined") return;
    // A ref root is only filled after mount, so read it here and not during render.
    const rootElement = root && "current" in root ? root.current : root;
    let fired = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (!visible) fired = false;
        else if (!fired) {
          fired = true;
          latest.current();
        }
      },
      { root: rootElement ?? null, rootMargin, threshold },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, sentinel, root, rootMargin, threshold]);

  return { sentinelRef };
}
