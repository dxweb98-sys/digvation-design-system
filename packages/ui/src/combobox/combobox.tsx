import {
  useEffect,
  useId,
  useMemo,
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

function ClearIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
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

const CHIP_CONTAINER_STYLES: Record<InputSize, string> = {
  sm: "min-h-8 px-1.5 py-1 text-xs",
  md: "min-h-10 px-2 py-1.5 text-sm",
  lg: "min-h-12 px-3 py-2 text-base",
};

const CHIP_STYLES: Record<InputSize, string> = {
  sm: "h-5 gap-0.5 pl-1.5 pr-0.5 text-[11px]",
  md: "h-6 gap-1 pl-2 pr-0.5 text-xs",
  lg: "h-7 gap-1 pl-2.5 pr-1 text-sm",
};

export type ComboboxOption = SelectOption;
export type ComboboxValue = string | number;

export interface ComboboxProps {
  label?: ReactNode;
  placeholder?: string;
  options?: readonly SelectOption[];
  /** Selected values. Omit to let the component manage them internally. */
  value?: readonly ComboboxValue[];
  size?: InputSize;
  onChange?: (value: ComboboxValue[]) => void;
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
  /** Optional cap for the number of selected items. */
  maxItems?: number;
}

/**
 * Multi-select searchable input. Selected values render as removable chips;
 * options can be searched, and with `allowCreate` a typed value that does not
 * exist yet can be added as a new chip.
 *
 * On mobile the search field moves into the bottom drawer so the query and
 * results stay visible together.
 */
export function DCombobox({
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
  maxItems,
}: ComboboxProps) {
  const id = useId();
  const { t } = useDLocalization();
  const isMobile = useIsMobileOverlay();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [internalValue, setInternalValue] = useState<ComboboxValue[]>([]);
  const [createdOptions, setCreatedOptions] = useState<
    Record<string, SelectOption>
  >({});
  const s = INPUT_SIZE_STYLES[size];
  const resolvedPlaceholder = placeholder ?? t("combobox.placeholder");
  const resolvedAsyncErrorMessage =
    asyncErrorMessage ?? t("combobox.asyncError");
  const selectedValues = value ?? internalValue;

  const { filtered, lookup, isFetching, fetchError } = useComboboxSource({
    options,
    fetchOptions,
    refetchKey,
    onFetchError,
    debounceMs,
    open,
    search,
    values: selectedValues,
  });

  const selectedOptions = useMemo(
    () =>
      selectedValues.map(
        (selectedValue) =>
          lookup.get(String(selectedValue)) ??
          createdOptions[String(selectedValue)] ?? {
            value: selectedValue,
            label: String(selectedValue),
          },
      ),
    [createdOptions, lookup, selectedValues],
  );

  useEffect(() => {
    if (!open || search) return;
    setActiveIndex(0);
  }, [open, search]);

  /**
   * Clear the query together with opening so the option list does not change
   * size during the drawer exit animation.
   */
  const openPanel = () => {
    if (!open) setSearch("");
    setOpen(true);
  };

  const closePanel = () => {
    setOpen(false);
    inputRef.current?.blur();
  };

  const commit = (next: ComboboxValue[]) => {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };

  const isSelected = (option: SelectOption) =>
    selectedValues.some(
      (selectedValue) => String(selectedValue) === String(option.value),
    );

  const toggle = (option: SelectOption) => {
    if (option.disabled) return;
    const key = String(option.value);
    if (isSelected(option)) {
      commit(
        selectedValues.filter(
          (selectedValue) => String(selectedValue) !== key,
        ),
      );
    } else {
      if (maxItems !== undefined && selectedValues.length >= maxItems) return;
      if (!lookup.has(key)) {
        setCreatedOptions((current) => ({ ...current, [key]: option }));
      }
      commit([...selectedValues, option.value]);
    }
    setActiveIndex(0);
  };

  const remove = (selectedValue: ComboboxValue) => {
    commit(
      selectedValues.filter(
        (current) => String(current) !== String(selectedValue),
      ),
    );
  };

  const create = () => {
    const next = search.trim();
    if (!next) return;
    const key = String(next);
    const existing = filtered.find(
      (option) =>
        String(option.label).toLocaleLowerCase() === next.toLocaleLowerCase(),
    );
    if (existing) {
      toggle(existing);
      return;
    }
    if (maxItems !== undefined && selectedValues.length >= maxItems) return;
    if (selectedValues.some((selectedValue) => String(selectedValue) === key)) {
      setSearch("");
      return;
    }
    onCreateOption?.(next);
    setCreatedOptions((current) => ({
      ...current,
      [key]: { value: next, label: next },
    }));
    commit([...selectedValues, next]);
    setSearch("");
    setActiveIndex(0);
  };

  const clear = () => {
    commit([]);
    closePanel();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      closePanel();
      return;
    }
    if (
      event.key === "Backspace" &&
      !search &&
      selectedValues.length > 0
    ) {
      event.preventDefault();
      remove(selectedValues[selectedValues.length - 1]);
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
        toggle(active);
      } else if (allowCreate && search.trim()) {
        event.preventDefault();
        create();
      }
    }
  };

  const showIdle = Boolean(idleMessage && !search && !fetchOptions);
  const showClear = clearable && selectedValues.length > 0 && !disabled;
  const exactMatch = filtered.some(
    (option) =>
      String(option.label).toLocaleLowerCase() ===
      search.trim().toLocaleLowerCase(),
  );
  const showCreate = allowCreate && Boolean(search.trim()) && !exactMatch;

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

  const emptyContent = createRow ?? (
    renderEmpty ? (
      renderEmpty(search)
    ) : (
      <p className="px-3 py-6 text-center text-sm text-(--color-text-muted)">
        {t("combobox.empty")}
      </p>
    )
  );

  const list = (
    <ComboboxList
      id={id}
      activeIndex={activeIndex}
      options={filtered}
      isSelected={isSelected}
      onHover={setActiveIndex}
      onSelect={toggle}
      renderOption={renderOption}
      loading={loading}
      fetching={isFetching}
      error={fetchError}
      asyncErrorMessage={resolvedAsyncErrorMessage}
      searchingLabel={t("combobox.searching")}
      showIdle={showIdle}
      idleMessage={idleMessage}
      emptyContent={emptyContent}
      createContent={createRow ?? undefined}
      multi
    />
  );

  const searchInput = (
    <div className="flex items-center gap-2">
      <div className="relative min-w-0 flex-1">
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
      <button
        type="button"
        onClick={closePanel}
        className="h-9 shrink-0 cursor-pointer rounded-(--radius-control) px-3 text-sm font-semibold text-(--color-brand) transition-colors hover:bg-(--color-surface-muted)"
      >
        {t("combobox.done")}
      </button>
    </div>
  );

  const summary = selectedOptions.length
    ? selectedOptions.map((option) => String(option.label)).join(", ")
    : resolvedPlaceholder;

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
                  selectedValues.length
                    ? "text-(--color-text)"
                    : "text-(--color-text-muted)/60",
                  showClear ? "pr-14" : "pr-10",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{summary}</span>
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
                    <ClearIcon className="size-3.5" />
                  </span>
                ) : null}
                {!disabled ? <ChevronDownIcon open={open} /> : null}
              </div>
            </div>
          ) : (
            <div
              onClick={(event) => {
                event.stopPropagation();
                openPanel();
                inputRef.current?.focus();
              }}
              className={cn(
                "relative flex w-full flex-wrap items-center gap-1.5 rounded-(--radius-control) border bg-(--color-surface) text-(--color-text) transition-colors focus-within:border-(--color-brand) focus-within:ring-2 focus-within:ring-(--color-brand)/20",
                CHIP_CONTAINER_STYLES[size],
                error ? "border-(--color-danger)" : "border-(--color-border)",
                disabled && "cursor-not-allowed bg-(--color-surface-muted) opacity-50",
                showClear && "pr-8",
              )}
            >
              {selectedOptions.map((option) => (
                <span
                  key={String(option.value)}
                  className={cn(
                    "inline-flex max-w-full items-center rounded-md bg-(--color-surface-muted) font-medium text-(--color-text)",
                    CHIP_STYLES[size],
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {!disabled ? (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={t("combobox.remove", {
                        label: String(option.label),
                      })}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={(event) => {
                        event.stopPropagation();
                        remove(option.value);
                      }}
                      className="grid size-4 shrink-0 cursor-pointer place-items-center rounded text-(--color-text-muted) transition-colors hover:bg-(--color-border) hover:text-(--color-text)"
                    >
                      <ClearIcon className="size-3" />
                    </button>
                  ) : null}
                </span>
              ))}
              <input
                ref={inputRef}
                id={id}
                role="combobox"
                aria-label={ariaLabel}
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
                value={search}
                placeholder={
                  selectedValues.length ? undefined : resolvedPlaceholder
                }
                onClick={(event) => {
                  event.stopPropagation();
                  openPanel();
                }}
                onFocus={openPanel}
                onChange={(event) => {
                  const next = event.target.value;
                  setSearch(next);
                  onSearchChange?.(next);
                  setOpen(true);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                className="min-w-16 flex-1 border-0 bg-transparent p-0 text-inherit outline-none placeholder:text-(--color-text-muted)/60 disabled:cursor-not-allowed"
              />
              {showClear ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={t("combobox.clear")}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    event.stopPropagation();
                    clear();
                  }}
                  className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-(--color-text-muted) transition-colors hover:bg-(--color-surface-muted)"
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
