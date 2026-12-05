import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { cn } from "../cn";
import { DDropdown, type FloatingScrollBehavior } from "../dropdown";
import { useDLocalization } from "../localization";
import { INPUT_SIZE_STYLES, type InputSize } from "../shared";

export interface SelectOption {
  value: string | number;
  label: ReactNode;
  disabled?: boolean;
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={cn("size-3.5 transition-transform", open && "rotate-180")}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-3.5"
    >
      <path d="m18 6-12 12M6 6l12 12" />
    </svg>
  );
}

export function selectOptionsFromChildren(children: ReactNode): SelectOption[] {
  return Children.toArray(children).flatMap((child) => {
    if (
      !isValidElement<{
        value?: string | number;
        disabled?: boolean;
        children?: ReactNode;
      }>(child)
    )
      return [];
    if (child.type !== "option" || child.props.value === undefined) return [];
    return [
      {
        value: child.props.value,
        label: child.props.children,
        ...(child.props.disabled === undefined
          ? {}
          : { disabled: child.props.disabled }),
      },
    ];
  });
}

function sameValue(
  left: string | number | null | undefined,
  right: string | number | null | undefined,
) {
  return String(left ?? "") === String(right ?? "");
}

export interface SelectProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "onChange" | "value" | "defaultValue"
> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  containerClassName?: string;
  options?: readonly SelectOption[];
  children?: ReactNode;
  placeholder?: ReactNode;
  clearable?: boolean;
  /** Compatibility search mode. Prefer DCombobox for autocomplete/async-search UX. */
  searchable?: boolean;
  loading?: boolean;
  emptyMessage?: ReactNode;
  asyncErrorMessage?: ReactNode;
  /** Compatibility async mode. Prefer DCombobox for new async-search flows. */
  fetchOptions?: (search: string) => Promise<readonly SelectOption[]>;
  /** Changing this value causes async options to be requested again when the panel is open. */
  refetchKey?: string | number | boolean | null;
  onFetchError?: (error: unknown) => void;
  value?: string | number | null;
  defaultValue?: string | number | null;
  size?: InputSize;
  debounceMs?: number;
  scrollBehavior?: FloatingScrollBehavior;
  onValueChange?: (value: string | number | null) => void;
  onChange?: (value: string | number | null) => void;
}

export const DSelect = forwardRef<HTMLButtonElement, SelectProps>(
  function DSelect(
    {
      className,
      children,
      label,
      hint,
      error,
      containerClassName,
      id: providedId,
      options,
      placeholder,
      clearable = true,
      searchable = false,
      loading = false,
      emptyMessage,
      asyncErrorMessage,
      fetchOptions,
      refetchKey,
      onFetchError,
      onValueChange,
      onChange,
      value,
      defaultValue = null,
      disabled = false,
      size = "md",
      debounceMs = 300,
      scrollBehavior = "reposition",
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const { t } = useDLocalization();
    const s = INPUT_SIZE_STYLES[size];
    const requestIdRef = useRef(0);
    const resolveRequestIdRef = useRef(0);
    const searchRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const [isOpen, setOpen] = useState(false);
    const [internalValue, setInternalValue] = useState<string | number | null>(
      defaultValue,
    );
    const [resolvedAsyncSelection, setResolvedAsyncSelection] =
      useState<SelectOption | null>(null);
    const [asyncOptions, setAsyncOptions] = useState<readonly SelectOption[]>(
      [],
    );
    const [isFetching, setFetching] = useState(false);
    const [fetchError, setFetchError] = useState<unknown>(null);
    const selectedValue = value === undefined ? internalValue : value;
    const resolvedPlaceholder = placeholder ?? t("select.placeholder");
    const resolvedEmptyMessage = emptyMessage ?? t("select.empty");
    const resolvedAsyncErrorMessage =
      asyncErrorMessage ?? t("select.asyncError");
    const staticOptions = useMemo(
      () => options?.slice() ?? selectOptionsFromChildren(children),
      [children, options],
    );
    const isAsync = Boolean(fetchOptions);
    const sourceOptions = isAsync ? asyncOptions : staticOptions;
    const filteredOptions = useMemo(
      () =>
        !isAsync && searchable && query
          ? sourceOptions.filter((option) =>
              String(option.label)
                .toLocaleLowerCase()
                .includes(query.toLocaleLowerCase()),
            )
          : sourceOptions,
      [isAsync, query, searchable, sourceOptions],
    );
    const selected =
      staticOptions.find((option) => sameValue(option.value, selectedValue)) ??
      (sameValue(resolvedAsyncSelection?.value, selectedValue)
        ? resolvedAsyncSelection
        : null);
    const showClear = Boolean(clearable && selected && !disabled);

    useEffect(() => {
      if (!isAsync || !fetchOptions || !isOpen) return;
      const requestId = ++requestIdRef.current;
      const timeout = window.setTimeout(() => {
        setFetching(true);
        setFetchError(null);
        void fetchOptions(query)
          .then((result) => {
            if (requestId === requestIdRef.current) setAsyncOptions(result);
          })
          .catch((nextError: unknown) => {
            if (requestId !== requestIdRef.current) return;
            setFetchError(nextError);
            onFetchError?.(nextError);
          })
          .finally(() => {
            if (requestId === requestIdRef.current) setFetching(false);
          });
      }, debounceMs);
      return () => window.clearTimeout(timeout);
    }, [
      debounceMs,
      fetchOptions,
      isAsync,
      isOpen,
      onFetchError,
      query,
      refetchKey,
    ]);

    useEffect(() => {
      if (
        !isAsync ||
        !fetchOptions ||
        selectedValue == null ||
        selectedValue === "" ||
        sameValue(resolvedAsyncSelection?.value, selectedValue)
      )
        return;
      const requestId = ++resolveRequestIdRef.current;
      void fetchOptions("")
        .then((result) => {
          if (requestId !== resolveRequestIdRef.current) return;
          const found = result.find((option) =>
            sameValue(option.value, selectedValue),
          );
          if (found) setResolvedAsyncSelection(found);
        })
        .catch((nextError: unknown) => onFetchError?.(nextError));
    }, [
      fetchOptions,
      isAsync,
      onFetchError,
      refetchKey,
      resolvedAsyncSelection?.value,
      selectedValue,
    ]);

    // Focus the search field without letting the browser scroll the page, and
    // clear the previous query as part of opening rather than closing so the
    // option list stays stable while the drawer animates out.
    useEffect(() => {
      if (!isOpen || !searchable) return;
      const frame = window.requestAnimationFrame(() => {
        searchRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(frame);
    }, [isOpen, searchable]);

    const selectedIndex = () => {
      const index = filteredOptions.findIndex((option) =>
        sameValue(option.value, selectedValue),
      );
      return index >= 0 ? index : 0;
    };

    const choose = (option: SelectOption) => {
      if (value === undefined) setInternalValue(option.value);
      setResolvedAsyncSelection(option);
      onValueChange?.(option.value);
      onChange?.(option.value);
      setOpen(false);
    };

    const clear = (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      if (value === undefined) setInternalValue(null);
      setResolvedAsyncSelection(null);
      onValueChange?.(null);
      onChange?.(null);
    };

    const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const count = filteredOptions.length || 1;
        if (!isOpen) {
          const start = selectedIndex();
          setQuery("");
          setOpen(true);
          setActiveIndex(
            event.key === "ArrowDown"
              ? (start + 1) % count
              : (start - 1 + count) % count,
          );
          return;
        }
        setActiveIndex((index) =>
          event.key === "ArrowDown"
            ? (index + 1) % count
            : (index - 1 + count) % count,
        );
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const active = filteredOptions[activeIndex];
        if (isOpen && active && !active.disabled) choose(active);
        else {
          setActiveIndex(selectedIndex());
          setQuery("");
          setOpen(true);
        }
      }
    };

    return (
      <div
        data-ds-component="select"
        className={cn("flex min-w-0 flex-col gap-1.5", containerClassName)}
      >
        {label ? (
          <label
            htmlFor={id}
            className={cn(
              s.label,
              "inline-block w-fit font-medium text-(--color-text)",
            )}
          >
            {label}
          </label>
        ) : null}
        <DDropdown
          matchWidth
          open={isOpen}
          onOpenChange={(next) => {
            if (next) {
              setQuery("");
              setActiveIndex(selectedIndex());
            }
            setOpen(next);
          }}
          contentRole="listbox"
          contentPadding={false}
          contentClassName="overflow-hidden"
          scrollBehavior={scrollBehavior}
          onClose={() => setOpen(false)}
          trigger={({ open }) => (
            <div className="relative">
              <button
                {...props}
                ref={ref}
                id={id}
                type="button"
                disabled={disabled}
                aria-invalid={Boolean(error) || undefined}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={`${id}-listbox`}
                onKeyDown={handleTriggerKeyDown}
                className={cn(
                  "cursor-pointer flex w-full items-center rounded-(--radius-control) border bg-(--color-surface) text-left transition-colors duration-150 focus-visible:border-(--color-brand) focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-brand)/20 disabled:cursor-not-allowed disabled:bg-(--color-surface-muted) disabled:opacity-50",
                  s.input,
                  error ? "border-(--color-danger)" : "border-(--color-border)",
                  selected
                    ? "text-(--color-text)"
                    : "text-(--color-text-muted)/60",
                  showClear ? (size === "sm" ? "pr-14" : "pr-16") : "pr-10",
                  className,
                )}
              >
                <span className="min-w-0 flex-1 truncate">
                  {selected ? selected.label : resolvedPlaceholder}
                </span>
              </button>
              <div
                className={cn(
                  "absolute top-1/2 flex -translate-y-1/2 items-center gap-1.5 text-(--color-text-muted)",
                  size === "sm" ? "right-2" : "right-2.5",
                )}
              >
                {showClear ? (
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={t("select.clear")}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={clear}
                    className="cursor-pointer flex size-4 shrink-0 items-center justify-center self-center rounded-md hover:bg-(--color-surface-muted) text-(--color-text-muted) transition-colors"
                  >
                    <ClearIcon />
                  </span>
                ) : null}
                {!disabled ? <ChevronDownIcon open={open} /> : null}
              </div>
            </div>
          )}
        >
          <div
            id={`${id}-listbox`}
            className="max-h-[70dvh] overflow-hidden sm:max-h-60"
          >
            {searchable ? (
              <div className="border-b border-(--color-border) p-1.5">
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder={t("select.searchPlaceholder")}
                  className="h-8 w-full rounded-(--radius-control) border border-(--color-border) bg-(--color-background) px-2.5 text-xs text-(--color-text) outline-none focus:border-(--color-brand) focus:ring-2 focus:ring-(--color-brand)/20"
                />
              </div>
            ) : null}
            <div className="max-h-[55dvh] space-y-0.5 overflow-y-auto p-1.5 sm:max-h-48">
              {loading || isFetching ? (
                <p className="px-3 py-2 text-sm text-(--color-text-muted)">
                  {t("select.loading")}
                </p>
              ) : fetchError ? (
                <p className="px-3 py-2 text-sm text-(--color-danger)">
                  {resolvedAsyncErrorMessage}
                </p>
              ) : filteredOptions.length === 0 ? (
                <p className="px-3 py-2 text-sm text-(--color-text-muted)">
                  {resolvedEmptyMessage}
                </p>
              ) : (
                filteredOptions.map((option, index) => {
                  const isSelected = sameValue(option.value, selectedValue);
                  return (
                    <button
                      key={String(option.value)}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (!option.disabled) choose(option);
                      }}
                      className={cn(
                        "cursor-pointer w-full rounded-(--radius-menu-item) px-3 py-2 text-left text-sm text-(--color-text) transition-colors hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-50",
                        isSelected &&
                          "bg-(--color-brand)/10 font-medium text-(--color-brand)",
                        index === activeIndex &&
                          !isSelected &&
                          "bg-(--color-surface-muted)",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </DDropdown>
        {error ? (
          <p className="text-xs text-(--color-danger)">{error}</p>
        ) : null}
        {!error && hint ? (
          <p className="text-xs text-(--color-text-muted)">{hint}</p>
        ) : null}
      </div>
    );
  },
);

DSelect.displayName = "DSelect";
