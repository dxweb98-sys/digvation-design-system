import { cn } from "../cn";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "../internal/icons";
import { useDLocalization } from "../localization";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  siblingCount?: number;
  disabled?: boolean;
  className?: string;
}

export function getPaginationItems(
  page: number,
  total: number,
  sibling = 1,
): (number | "ellipsis")[] {
  if (total <= 7)
    return Array.from({ length: Math.max(total, 0) }, (_, i) => i + 1);
  const start = Math.max(2, page - sibling);
  const end = Math.min(total - 1, page + sibling);
  const items: (number | "ellipsis")[] = [1];
  if (start > 2) items.push("ellipsis");
  for (let i = start; i <= end; i += 1) items.push(i);
  if (end < total - 1) items.push("ellipsis");
  items.push(total);
  return items;
}

const pageButtonBase =
  "cursor-pointer grid size-9 appearance-none place-items-center rounded-lg text-sm font-medium outline-none transition-colors duration-(--motion-duration-fast) focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]/25 disabled:cursor-not-allowed disabled:opacity-40";

export function DPagination({
  page,
  totalPages,
  onChange,
  siblingCount = 1,
  disabled = false,
  className,
}: PaginationProps) {
  const { t } = useDLocalization();
  const go = (next: number) => {
    if (!disabled && next >= 1 && next <= totalPages && next !== page)
      onChange(next);
  };

  return (
    <nav
      data-ds-component="pagination"
      aria-label={t("pagination.label")}
      className={cn("flex items-center gap-1", className)}
    >
      <button
        type="button"
        aria-label={t("pagination.previous")}
        disabled={disabled || page <= 1}
        onClick={() => go(page - 1)}
        className={cn(
          pageButtonBase,
          "border border-(--color-border) bg-(--color-surface) text-(--color-text-muted) hover:bg-(--color-surface-muted)",
        )}
      >
        <ChevronLeftIcon size={16} />
      </button>

      {getPaginationItems(page, totalPages, siblingCount).map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`e-${index}`}
            aria-hidden="true"
            className="grid size-9 place-items-center text-(--color-text-muted)"
          >
            <MoreHorizontalIcon size={16} />
          </span>
        ) : (
          <button
            type="button"
            key={item}
            aria-current={item === page ? "page" : undefined}
            onClick={() => go(item)}
            className={cn(
              pageButtonBase,
              item === page
                ? "border border-(--color-brand) bg-(--color-brand) text-(--color-brand-foreground)"
                : "border border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-surface-muted)",
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        aria-label={t("pagination.next")}
        disabled={disabled || page >= totalPages}
        onClick={() => go(page + 1)}
        className={cn(
          pageButtonBase,
          "border border-(--color-border) bg-(--color-surface) text-(--color-text-muted) hover:bg-(--color-surface-muted)",
        )}
      >
        <ChevronRightIcon size={16} />
      </button>
    </nav>
  );
}
