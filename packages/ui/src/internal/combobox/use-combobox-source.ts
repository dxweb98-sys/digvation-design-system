import { useEffect, useMemo, useRef, useState } from "react";

import type { SelectOption } from "../../select";

export interface UseComboboxSourceOptions {
  options: readonly SelectOption[];
  fetchOptions?: (search: string) => Promise<readonly SelectOption[]>;
  refetchKey?: string | number | boolean | null;
  onFetchError?: (error: unknown) => void;
  debounceMs: number;
  open: boolean;
  search: string;
  values: readonly (string | number)[];
}

/**
 * Shared data source for the searchable choice components. Handles the async
 * debounce, stale-response guards, local filtering and resolution of the
 * selected values back to their options.
 */
export function useComboboxSource({
  options,
  fetchOptions,
  refetchKey,
  onFetchError,
  debounceMs,
  open,
  search,
  values,
}: UseComboboxSourceOptions) {
  const [asyncOptions, setAsyncOptions] = useState<readonly SelectOption[]>([]);
  const [resolvedOptions, setResolvedOptions] = useState<
    readonly SelectOption[]
  >([]);
  const [isFetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState<unknown>(null);
  const searchRequestIdRef = useRef(0);
  const resolveRequestIdRef = useRef(0);
  const isAsync = Boolean(fetchOptions);
  const valuesKey = values.map((value) => String(value)).join("\u0000");

  useEffect(() => {
    if (!fetchOptions || !open) return;
    const requestId = ++searchRequestIdRef.current;
    const timeout = window.setTimeout(() => {
      setFetching(true);
      setFetchError(null);
      void fetchOptions(search)
        .then((result) => {
          if (requestId === searchRequestIdRef.current) setAsyncOptions(result);
        })
        .catch((nextError: unknown) => {
          if (requestId !== searchRequestIdRef.current) return;
          setFetchError(nextError);
          onFetchError?.(nextError);
        })
        .finally(() => {
          if (requestId === searchRequestIdRef.current) setFetching(false);
        });
    }, debounceMs);
    return () => window.clearTimeout(timeout);
  }, [debounceMs, fetchOptions, onFetchError, open, refetchKey, search]);

  useEffect(() => {
    if (!fetchOptions || !valuesKey) return;
    const requestId = ++resolveRequestIdRef.current;
    void fetchOptions("")
      .then((result) => {
        if (requestId === resolveRequestIdRef.current) {
          setResolvedOptions(result);
        }
      })
      .catch((nextError: unknown) => onFetchError?.(nextError));
  }, [fetchOptions, onFetchError, refetchKey, valuesKey]);

  const source = isAsync ? asyncOptions : options;

  const filtered = useMemo(
    () =>
      isAsync
        ? source
        : source.filter((option) =>
            String(option.label)
              .toLocaleLowerCase()
              .includes(search.toLocaleLowerCase()),
          ),
    [isAsync, search, source],
  );

  const lookup = useMemo(() => {
    const map = new Map<string, SelectOption>();
    for (const option of resolvedOptions) map.set(String(option.value), option);
    for (const option of options) map.set(String(option.value), option);
    return map;
  }, [options, resolvedOptions]);

  return { isAsync, filtered, lookup, isFetching, fetchError };
}
