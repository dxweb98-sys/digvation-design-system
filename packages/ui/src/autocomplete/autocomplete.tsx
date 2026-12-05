import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "../cn";
import { DDropdown, type FloatingScrollBehavior } from "../dropdown";
import { ComboboxList } from "../internal/combobox/combobox-list";
import { useComboboxSource } from "../internal/combobox/use-combobox-source";
import { useIsMobileOverlay } from "../internal/overlay/use-overlay";
import { useDLocalization } from "../localization";
import { INPUT_SIZE_STYLES, type InputSize } from "../shared";
import type { SelectOption } from "../select";

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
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
      aria-hidden="true"
    >
      <path d="m18 6-12 12M6 6l12 12" />
    </svg>
  );
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={cn(
        "size-4 transition-transform duration-150",
        open && "rotate-180",
      )}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function sameValue(
  left: string | number | null | undefined,
  right: string | number | null | undefined,
) {
  return String(left ?? "") === String(right ?? "");
}

export type AutocompleteOption = SelectOption;

export interface AutocompleteProps {
  label?: ReactNode;
  placeholder?: string;
  options?: readonly SelectOption[];
  value?: string | number | null;
  size?: InputSize;
  onChange?: (value: string | number | null) => void;
  fetchOptions?: (search: string) => Promise<readonly SelectOption[]>;
  refetchKey?: string | number | boolean | null;
  onFetchError?: (error: unknown) => void;
  asyncErrorMessage?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  clearable?: boolean;
  containerClassName?: string;
  renderEmpty?: (inputValue: string) => ReactNode;
  allowCreate?: boolean;
  onCreateOption?: (value: string) => void;
  renderCreateOption?: (inputValue: string, onClick: () => void) => ReactNode;
  renderOption?: (option: SelectOption, isSelected: boolean) => ReactNode;
  onSearchChange?: (query: string) => void;
  loading?: boolean;
  idleMessage?: ReactNode;
  ariaLabel?: string;
  debounceMs?: number;
  scrollBehavior?: FloatingScrollBehavior;
}

/**
 * Single-value searchable input. Typing filters the options and, when
 * `allowCreate` is enabled, the typed value can be selected even when it does
 * not exist yet.
 *
 * On mobile the trigger becomes a display button and the search field moves
 * into the bottom drawer, so the query and the results are visible together.
 */
export function DAutocomplete({
  label,
  placeholder,
  options = [],
  value,
  size = "md",
  onChange,
  fetchOptions,
  refetchKey,
  onFetchError,
  asyncErrorMessage,
  error,
  hint,
  disabled = false,
  clearable = true,
  containerClassName,
  allowCreate = false,
  onCreateOption,
  renderEmpty,
  renderCreateOption,
  renderOption,
  onSearchChange,
  loading = false,
  idleMessage,
  ariaLabel,
  debounceMs = 300,
  scrollBehavior = "reposition",
}: AutocompleteProps) {
  const id = useId();
  const { t } = useDLocalization();
  const isMobile = useIsMobileOverlay();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [createdOptions, setCreatedOptions] = useState<
    Record<string, SelectOption>
  >({});
  const s = INPUT_SIZE_STYLES[size];
  const resolvedPlaceholder = placeholder ?? t("combobox.placeholder");
  const resolvedAsyncErrorMessage =
    asyncErrorMessage ?? t("combobox.asyncError");

  const { filtered, lookup, isFetching, fetchError } = useComboboxSource({
    options,
    fetchOptions,
    refetchKey,
    onFetchError,
    debounceMs,
    open,
    search,
    values: value == null || value === "" ? [] : [value],
  });

  const selectedOption =
    value == null || value === ""
      ? null
      : (lookup.get(String(value)) ??
        createdOptions[String(value)] ?? {
          value,
          label: String(value),
        });

  useEffect(() => {
    if (!open || search) return;
    const selectedIndex = filtered.findIndex((option) =>
      sameValue(option.value, value),
    );
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [filtered, open, search, value]);

  /**
   * Clear the query in the same update that opens the panel. Doing this on
   * close instead makes the option list change size while the drawer is still
   * animating out, which is what makes the exit look glitchy.
   */
  const openPanel = () => {
    if (!open) setSearch("");
    setOpen(true);
  };

  const closePanel = () => {
    setOpen(false);
    inputRef.current?.blur();
  };

  const choose = (option: SelectOption) => {
    if (option.disabled) return;
    setCreatedOptions((current) => ({
      ...current,
      [String(option.value)]: option,
    }));
    onChange?.(option.value);
    closePanel();
  };

  const clear = () => {
    onChange?.(null);
    closePanel();
  };

  const create = () => {
    const next = search.trim();
    if (!next) return;
    onCreateOption?.(next);
    onChange?.(next);
    setCreatedOptions((current) => ({
      ...current,
      [next]: { value: next, label: next },
    }));
    closePanel();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      closePanel();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openPanel();
      setActiveIndex((current) => {
        const count = filtered.length || 1;
        return event.key === "ArrowDown"
          ? (current + 1) % count
          : (current - 1 + count) % count;
      });
      return;
    }
    if (event.key === "Home" && open) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (event.key === "End" && open) {
      event.preventDefault();
      setActiveIndex(Math.max(0, filtered.length - 1));
      return;
    }
    if (event.key === "Enter" && open) {
      const active = filtered[activeIndex];
      if (active && !active.disabled) {
        event.preventDefault();
        choose(active);
      } else if (allowCreate && search.trim()) {
        event.preventDefault();
        create();
      }
    }
  };

  const showIdle = Boolean(idleMessage && !search && !fetchOptions);
  const showCreate = allowCreate && Boolean(search.trim());
  const showClear = clearable && Boolean(selectedOption) && !disabled;

  const createRow = showCreate ? (
    renderCreateOption ? (
      renderCreateOption(search, create)
    ) : (
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => {
          event.stopPropagation();
          create();
        }}
        className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-(--color-brand) hover:bg-(--color-surface-muted)"
      >
        {t("combobox.useValue", { value: search.trim() })}
      </button>
    )
  ) : null;

  const emptyContent = renderEmpty ? (
    renderEmpty(search)
  ) : createRow ? (
    createRow
  ) : (
    <p className="px-3 py-6 text-center text-sm text-(--color-text-muted)">
      {t("combobox.empty")}
    </p>
  );

  const list = (
    <ComboboxList
      id={id}
      activeIndex={activeIndex}
      options={filtered}
      isSelected={(option) => sameValue(option.value, value)}
      onHover={setActiveIndex}
      onSelect={choose}
      renderOption={renderOption}
      loading={loading}
      fetching={isFetching}
      error={fetchError}
      asyncErrorMessage={resolvedAsyncErrorMessage}
      searchingLabel={t("combobox.searching")}
      showIdle={showIdle}
      idleMessage={idleMessage}
      emptyContent={emptyContent}
    />
  );

  const searchInput = (
    <div className="relative">
      <SearchIcon
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-(--color-text-muted)",
          s.iconLeft,
        )}
      />
      <input
        ref={inputRef}
        role="combobox"
        aria-label={ariaLabel ?? resolvedPlaceholder}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-activedescendant={
          open && filtered[activeIndex]
            ? `${id}-option-${activeIndex}`
            : undefined
        }
        autoComplete="off"
        type="text"
        value={search}
        placeholder={resolvedPlaceholder}
        onChange={(event) => {
          const next = event.target.value;
          setSearch(next);
          onSearchChange?.(next);
          setOpen(true);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          "w-full rounded-(--radius-control) border bg-(--color-surface) text-(--color-text) focus-visible:border-(--color-brand) focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-brand)/20 disabled:cursor-not-allowed disabled:bg-(--color-surface-muted) disabled:opacity-50",
          s.input,
          "pl-10 pr-3",
          error
            ? "border-(--color-danger) focus:ring-(--color-danger)/20"
            : "border-(--color-border)",
        )}
      />
    </div>
  );

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", containerClassName)}>
      {label ? (
        <label
          htmlFor={id}
          className={cn(s.label, "w-fit font-medium text-(--color-text)")}
        >
          {label}
        </label>
      ) : null}
      <DDropdown
        matchWidth
        open={open}
        onOpenChange={(next) => {
          if (next) openPanel();
          else closePanel();
        }}
        contentRole="listbox"
        contentPadding={false}
        contentClassName="max-h-[70dvh] overflow-y-auto p-1.5 sm:max-h-60"
        scrollBehavior={scrollBehavior}
        mobileHeader={isMobile ? searchInput : undefined}
        onClose={closePanel}
        trigger={() =>
          isMobile ? (
            <div className="relative">
              <button
                id={id}
                type="button"
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={`${id}-listbox`}
                aria-invalid={Boolean(error) || undefined}
                className={cn(
                  "cursor-pointer flex w-full items-center rounded-(--radius-control) border bg-(--color-surface) text-left transition-colors duration-150 focus-visible:border-(--color-brand) focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-brand)/20 disabled:cursor-not-allowed disabled:bg-(--color-surface-muted) disabled:opacity-50",
                  s.input,
                  error
                    ? "border-(--color-danger)"
                    : "border-(--color-border)",
                  selectedOption
                    ? "text-(--color-text)"
                    : "text-(--color-text-muted)/60",
                  showClear ? "pr-14" : "pr-10",
                )}
              >
                <span className="min-w-0 flex-1 truncate">
                  {selectedOption ? selectedOption.label : resolvedPlaceholder}
                </span>
              </button>
              <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1.5 text-(--color-text-muted)">
                {showClear ? (
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={t("combobox.clear")}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      clear();
                    }}
                    className="cursor-pointer flex size-4 shrink-0 items-center justify-center self-center rounded-md text-(--color-text-muted) transition-colors hover:bg-(--color-surface-muted)"
                  >
                    <ClearIcon />
                  </span>
                ) : null}
                {!disabled ? <ChevronDownIcon open={open} /> : null}
              </div>
            </div>
          ) : (
            <div className="relative">
              <SearchIcon
                className={cn(
                  "pointer-events-none absolute top-1/2 -translate-y-1/2 text-(--color-text-muted)",
                  s.iconLeft,
                )}
              />
              <input
                ref={inputRef}
                id={id}
                aria-label={ariaLabel}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={open}
                aria-invalid={Boolean(error) || undefined}
                aria-controls={`${id}-listbox`}
                aria-activedescendant={
                  open && filtered[activeIndex]
                    ? `${id}-option-${activeIndex}`
                    : undefined
                }
                autoComplete="off"
                type="text"
                disabled={disabled}
                value={open ? search : String(selectedOption?.label ?? "")}
                placeholder={
                  selectedOption
                    ? String(selectedOption.label)
                    : resolvedPlaceholder
                }
                onClick={(event) => {
                  event.stopPropagation();
                  openPanel();
                }}
                onFocus={() => {
                  openPanel();
                  const selectedIndex = filtered.findIndex((option) =>
                    sameValue(option.value, value),
                  );
                  setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
                }}
                onChange={(event) => {
                  const next = event.target.value;
                  setSearch(next);
                  onSearchChange?.(next);
                  setOpen(true);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                className={cn(
                  "w-full rounded-lg border bg-(--color-surface) text-(--color-text) focus-visible:border-(--color-brand) focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-brand)/20 disabled:cursor-not-allowed disabled:bg-(--color-surface-muted) disabled:opacity-50",
                  s.input,
                  "pl-10 pr-10",
                  error
                    ? "border-(--color-danger) focus:ring-(--color-danger)/20"
                    : "border-(--color-border)",
                )}
              />
              {showClear ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={t("combobox.clear")}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    clear();
                  }}
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 cursor-pointer flex size-5 shrink-0 items-center justify-center self-center rounded-md text-(--color-text-muted) transition-colors hover:bg-(--color-surface-muted)",
                    s.clear,
                  )}
                >
                  <ClearIcon />
                </button>
              ) : null}
            </div>
          )
        }
      >
        {list}
      </DDropdown>
      {error ? <p className="text-xs text-(--color-danger)">{error}</p> : null}
      {!error && hint ? (
        <p className="text-xs text-(--color-text-muted)">{hint}</p>
      ) : null}
    </div>
  );
}
