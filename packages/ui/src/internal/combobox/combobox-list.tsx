import type { ReactNode } from "react";

import { cn } from "../../cn";
import type { SelectOption } from "../../select";

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      className="size-4 shrink-0"
      aria-hidden="true"
    >
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

export interface ComboboxListProps {
  id: string;
  activeIndex: number;
  options: readonly SelectOption[];
  isSelected: (option: SelectOption) => boolean;
  onHover: (index: number) => void;
  onSelect: (option: SelectOption) => void;
  renderOption?: (option: SelectOption, isSelected: boolean) => ReactNode;
  loading: boolean;
  fetching: boolean;
  error: unknown;
  asyncErrorMessage: ReactNode;
  searchingLabel: ReactNode;
  showIdle: boolean;
  idleMessage?: ReactNode;
  emptyContent: ReactNode;
  createContent?: ReactNode;
  multi?: boolean;
}

export function ComboboxList({
  id,
  activeIndex,
  options,
  isSelected,
  onHover,
  onSelect,
  renderOption,
  loading,
  fetching,
  error,
  asyncErrorMessage,
  searchingLabel,
  showIdle,
  idleMessage,
  emptyContent,
  createContent,
  multi = false,
}: ComboboxListProps) {
  return (
    <div id={`${id}-listbox`} className="space-y-0.5">
      {loading || fetching ? (
        <p className="px-3 py-6 text-center text-sm text-(--color-text-muted)">
          {searchingLabel}
        </p>
      ) : error ? (
        <p className="px-3 py-6 text-center text-sm text-(--color-danger)">
          {asyncErrorMessage}
        </p>
      ) : showIdle ? (
        <p className="px-3 py-6 text-center text-sm text-(--color-text-muted)">
          {idleMessage}
        </p>
      ) : options.length === 0 ? (
        emptyContent
      ) : (
        <>
          {options.map((option, index) => {
            const selected = isSelected(option);
            return (
              <button
                id={`${id}-option-${index}`}
                key={String(option.value)}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={option.disabled}
                onMouseEnter={() => onHover(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(option);
                }}
                className={cn(
                  "cursor-pointer flex w-full items-center gap-2 rounded-(--radius-menu-item) px-3 py-2 text-left text-sm text-(--color-text) transition-colors hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-50",
                  selected &&
                    "bg-(--color-brand)/10 font-medium text-(--color-brand)",
                  index === activeIndex &&
                    !selected &&
                    "bg-(--color-surface-muted)",
                )}
              >
                <span className="min-w-0 flex-1">
                  {renderOption ? renderOption(option, selected) : option.label}
                </span>
                {multi && selected ? <CheckIcon /> : null}
              </button>
            );
          })}
          {createContent}
        </>
      )}
    </div>
  );
}
