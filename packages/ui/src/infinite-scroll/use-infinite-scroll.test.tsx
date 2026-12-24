import { act, cleanup, render } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDInfiniteScroll, type InfiniteScrollOptions } from "./use-infinite-scroll";

type Observer = { cb: (e: { isIntersecting: boolean }[]) => void; options: IntersectionObserverInit; observe: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> };
let observers: Observer[] = [];

beforeEach(() => {
  observers = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = vi.fn();
      disconnect = vi.fn();
      constructor(public cb: Observer["cb"], public options: IntersectionObserverInit) {
        observers.push(this as unknown as Observer);
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Probe(props: InfiniteScrollOptions) {
  const { sentinelRef } = useDInfiniteScroll(props);
  return <div ref={sentinelRef} data-testid="sentinel" />;
}
const hit = (o: Observer, isIntersecting = true) => act(() => o.cb([{ isIntersecting }]));

describe("useDInfiniteScroll", () => {
  it("observes the sentinel with root, rootMargin and threshold, and calls onLoadMore when it is visible", () => {
    const onLoadMore = vi.fn();
    const root = document.createElement("div");
    render(<Probe enabled onLoadMore={onLoadMore} root={root} rootMargin="50px" threshold={0.5} />);
    expect(observers).toHaveLength(1);
    expect(observers[0].options).toMatchObject({ root, rootMargin: "50px", threshold: 0.5 });
    expect(observers[0].observe).toHaveBeenCalledTimes(1);
    hit(observers[0], false);
    expect(onLoadMore).not.toHaveBeenCalled();
    hit(observers[0]);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("does not fire in a storm while the sentinel stays visible, but fires again after it leaves and returns", () => {
    const onLoadMore = vi.fn();
    render(<Probe enabled onLoadMore={onLoadMore} />);
    hit(observers[0]);
    hit(observers[0]);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    hit(observers[0], false);
    hit(observers[0]);
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it("creates no observer while disabled and re-observes when enabled turns on again", () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<Probe enabled={false} onLoadMore={onLoadMore} />);
    expect(observers).toHaveLength(0);
    rerender(<Probe enabled onLoadMore={onLoadMore} />);
    expect(observers).toHaveLength(1);
    hit(observers[0]);
    rerender(<Probe enabled={false} onLoadMore={onLoadMore} />);
    expect(observers[0].disconnect).toHaveBeenCalled();
    rerender(<Probe enabled onLoadMore={onLoadMore} />);
    expect(observers).toHaveLength(2);
    hit(observers[1]);
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it("accepts a ref as root, disconnects on unmount and always calls the latest callback", () => {
    const first = vi.fn();
    const second = vi.fn();
    const rootRef = createRef<HTMLDivElement>();
    const holder = document.createElement("div");
    (rootRef as { current: HTMLDivElement | null }).current = holder;
    const { rerender, unmount } = render(<Probe enabled onLoadMore={first} root={rootRef} />);
    expect(observers[0].options.root).toBe(holder);
    rerender(<Probe enabled onLoadMore={second} root={rootRef} />);
    expect(observers).toHaveLength(1);
    hit(observers[0]);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
  });

  it("does nothing, without crashing, when IntersectionObserver is unavailable", () => {
    vi.unstubAllGlobals();
    vi.stubGlobal("IntersectionObserver", undefined);
    expect(() => render(<Probe enabled onLoadMore={vi.fn()} />)).not.toThrow();
  });
});
