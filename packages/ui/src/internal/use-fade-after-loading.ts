import { useRef } from "react";

export function useFadeAfterLoading(loading?: boolean) {
  const was = useRef(loading);
  const fade = useRef(false);
  if (was.current && !loading) fade.current = true;
  if (loading) fade.current = false;
  was.current = loading;
  return fade.current ? "ds-fade-in" : undefined;
}
