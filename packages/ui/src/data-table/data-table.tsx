import { useState, type CSSProperties, type ReactNode } from "react";

import { cn } from "../cn";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "../internal/icons";
import { DDropdown } from "../dropdown";
import { useDLocalization } from "../localization";
import { DSearchInput } from "../search-input";
import { DSkeleton } from "../skeleton";

export type SortDirection = "asc" | "desc";
export type CellTransform =
  | "uppercase"
  | "lowercase"
  | "capitalize"
  | "none"
  | ((value: unknown) => ReactNode);
type LegacyTableCellRenderer = Function & {
  readonly __legacyTableCellRenderer?: never;
};
export interface TableColumn<T> {
  key: keyof T | string;
  label: ReactNode;
  render?: ((row: T, index: number) => ReactNode) | LegacyTableCellRenderer;
  align?: "left" | "center" | "right";
  width?: string;
  sortable?: boolean;
  type?: "text" | "currency" | "number" | "date";
  transform?: CellTransform;
  trasform?: CellTransform;
}
export interface TableAction<T> {
  label: ReactNode;
  onClick: (row: T) => void;
  icon?: ReactNode;
  variant?: "default" | "danger";
  show?: (row: T) => boolean;
}
export interface TablePagination {
  page: number;
  pageSize: number;
  total: number;
}
export function getPaginationPages(page: number, totalPages: number): number[] {
  const count = Math.min(Math.max(totalPages, 1), 5);
  if (totalPages <= 5)
    return Array.from({ length: count }, (_, index) => index + 1);
  const start = Math.min(Math.max(page - 2, 1), totalPages - 4);
  return Array.from({ length: 5 }, (_, index) => start + index);
}
export interface DataTableProps<T> {
  columns: readonly TableColumn<T>[];
  data: readonly T[];
  rowKey?: keyof T | ((row: T, index: number) => string);
  loading?: boolean;
  emptyMessage?: ReactNode;
  onRowClick?: (row: T) => void;
  sortBy?: string;
  sortDirection?: SortDirection;
  sortDir?: SortDirection;
  onSort?: (key: string, direction: SortDirection) => void;
  pagination?: TablePagination;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: readonly number[];
  actions?: readonly TableAction<T>[] | ((row: T, index: number) => ReactNode);
  searchable?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (query: string) => void;
  headerActions?: ReactNode;
  /** Rows fade in one after another (first 8 only) when the data appears. */
  animate?: boolean;
  filters?: ReactNode;
}

type Translator = ReturnType<typeof useDLocalization>["t"];
function rawValue<T>(row: T, key: string): unknown {
  if (row && typeof row === "object")
    return (row as Record<string, unknown>)[key];
  return undefined;
}
function toDisplay(value: unknown, t: Translator): string {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean")
    return value ? t("common.yes") : t("common.no");
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  return "-";
}
function toNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}
function formatValue<T>(
  column: TableColumn<T>,
  row: T,
  index: number,
  locale: string,
  t: Translator,
): ReactNode {
  const value = rawValue(row, String(column.key));
  if (column.render) {
    const render = column.render as (...args: unknown[]) => ReactNode;
    return render.length >= 3 ? render(value, row, index) : render(row, index);
  }
  let formatted: ReactNode;
  if (column.type === "currency")
    formatted = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(toNumber(value));
  else if (column.type === "number")
    formatted = new Intl.NumberFormat(locale).format(toNumber(value));
  else if (column.type === "date") {
    const date =
      value instanceof Date
        ? value
        : typeof value === "string"
          ? new Date(value)
          : null;
    formatted =
      date && !Number.isNaN(date.getTime())
        ? new Intl.DateTimeFormat(locale, {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }).format(date)
        : "-";
  } else formatted = toDisplay(value, t);
  const transform = column.transform ?? column.trasform;
  if (typeof transform === "function") return transform(formatted);
  if (typeof formatted !== "string") return formatted;
  if (transform === "uppercase") return formatted.toUpperCase();
  if (transform === "lowercase") return formatted.toLowerCase();
  if (transform === "capitalize")
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  return formatted;
}
function alignmentClass<T>(column: TableColumn<T>) {
  return cn(
    column.align === "center" && "text-center",
    column.align === "right" && "text-right",
    (!column.align || column.align === "left") && "text-left",
  );
}
function FilterIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
    >
      <path d="M4 6h16M7 12h10M10 18h4" />
    </svg>
  );
}
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;
function PageSizeSelect({
  value,
  onChange,
  options = DEFAULT_PAGE_SIZE_OPTIONS,
}: {
  value: number;
  onChange?: (value: number) => void;
  options?: readonly number[];
}) {
  if (!onChange)
    return <span className="font-medium text-(--color-text)">{value}</span>;
  return (
    <DDropdown
      placement="top-start"
      closeOnItemClick
      scrollBehavior="close"
      contentPadding={false}
      trigger={({ open }) => (
        <button
          type="button"
          className="relative flex h-8 cursor-pointer appearance-none items-center rounded-lg border border-(--color-border) bg-(--color-background) px-2 pr-6 text-sm text-(--color-text) outline-none hover:bg-(--color-surface-muted) focus-visible:ring-2 focus-visible:ring-(--color-focus)/25"
        >
          {value}
          <ChevronDownIcon
            size={14}
            className={cn(
              "absolute right-1.5 transition-transform duration-(--motion-duration-fast)",
              open && "rotate-180",
            )}
          />
        </button>
      )}
    >
      <div className="min-w-18 space-y-0.5 p-1.5">
        {options.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => onChange(size)}
            className={cn(
              "w-full cursor-pointer appearance-none rounded-(--radius-menu-item) border-0 bg-transparent px-3 py-2 text-left text-sm hover:bg-(--color-surface-muted)",
              size === value &&
                "bg-(--color-brand)/10 font-medium text-(--color-brand)",
            )}
          >
            {size}
          </button>
        ))}
      </div>
    </DDropdown>
  );
}
function ActionMenu<T>({
  actions,
  row,
}: {
  actions: readonly TableAction<T>[];
  row: T;
}) {
  const visible = actions.filter((action) => !action.show || action.show(row));
  if (!visible.length) return null;
  return (
    <DDropdown
      placement="bottom-end"
      closeOnItemClick
      scrollBehavior="close"
      trigger={({ open }) => (
        <span
          className={cn(
            "cursor-pointer inline-flex size-8 items-center justify-center rounded-lg border border-(--color-border) bg-(--color-background) text-(--color-text-muted) hover:bg-(--color-surface-muted)",
            open && "bg-(--color-surface-muted) text-(--color-text)",
          )}
        >
          <MoreHorizontalIcon size={16} />
        </span>
      )}
    >
      <div className="min-w-45 px-1.5 py-1">
        {visible.map((action, index) => (
          <button
            key={index}
            type="button"
            onClick={() => action.onClick(row)}
            className={cn(
              "cursor-pointer flex w-full appearance-none items-center gap-2.5 rounded-(--radius-menu-item) border-0 bg-transparent px-3 py-2.5 text-left text-sm hover:bg-(--color-surface-muted)",
              action.variant === "danger"
                ? "text-(--color-danger)"
                : "text-(--color-text)",
            )}
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </div>
    </DDropdown>
  );
}

export function DDataTable<T>({
  columns,
  data,
  rowKey = "id" as keyof T,
  loading = false,
  emptyMessage,
  onRowClick,
  sortBy,
  sortDirection,
  sortDir,
  onSort,
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
  actions,
  searchable = false,
  searchPlaceholder,
  searchValue = "",
  onSearchChange,
  headerActions,
  animate = false,
  filters,
}: DataTableProps<T>) {
  const { locale, t } = useDLocalization();
  const [showFilters, setShowFilters] = useState(false);
  const direction = sortDirection ?? sortDir ?? "asc";
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;
  const resolvedEmpty = emptyMessage ?? t("dataTable.empty");
  const resolvedSearch = searchPlaceholder ?? t("dataTable.searchPlaceholder");
  const getKey = (row: T, index: number) => {
    if (typeof rowKey === "function") return rowKey(row, index);
    const value = rawValue(row, String(rowKey));
    return value === null || value === undefined || value === ""
      ? String(index)
      : String(value);
  };
  const changeSort = (column: TableColumn<T>) => {
    if (!column.sortable || !onSort) return;
    onSort(
      String(column.key),
      sortBy === String(column.key) && direction === "asc" ? "desc" : "asc",
    );
  };
  const actionArray = Array.isArray(actions) ? actions : null;
  const actionRenderer = typeof actions === "function" ? actions : null;
  const hasActions = Boolean(actionArray?.length || actionRenderer);
  const renderActions = (row: T, index: number) =>
    actionRenderer ? (
      actionRenderer(row, index)
    ) : actionArray ? (
      <ActionMenu actions={actionArray} row={row} />
    ) : null;
  const renderValue = (column: TableColumn<T>, row: T, index: number) =>
    formatValue(column, row, index, locale, t);

  return (
    <div
      data-ds-component="data-table"
      className="overflow-visible rounded-(--radius-card) border border-(--color-border) bg-(--color-surface)"
    >
      {searchable || headerActions || filters ? (
        <div className="space-y-4 border-b border-(--color-border) px-4 py-3">
          <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
            <div className="flex min-w-0 basis-full items-center gap-2 sm:basis-0 sm:flex-1">
              {searchable ? (
                <DSearchInput
                  value={searchValue}
                  onChange={(query) => onSearchChange?.(query)}
                  placeholder={resolvedSearch}
                  debounceMs={500}
                  align="left"
                  expandedWidth="260px"
                  className="min-w-0 flex-1 sm:flex-none"
                />
              ) : null}
              {filters ? (
                <button
                  type="button"
                  aria-label={t("dataTable.toggleFilters")}
                  onClick={() => setShowFilters((value) => !value)}
                  className={cn(
                    "inline-flex h-9 w-11 shrink-0 appearance-none items-center justify-center rounded-xl border text-sm shadow-sm outline-none transition-all focus-visible:ring-2 focus-visible:ring-(--color-focus)/25",
                    showFilters
                      ? "border-(--color-brand) bg-(--color-brand) text-(--color-brand-foreground)"
                      : "border-(--color-border) bg-(--color-background) text-(--color-text-muted) hover:bg-(--color-surface-muted)",
                  )}
                >
                  <FilterIcon />
                </button>
              ) : null}
            </div>
            {headerActions ? (
              <div className="flex shrink-0 items-center justify-end gap-2 max-sm:w-full">
                {headerActions}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      {filters ? (
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-(--motion-duration-slow) motion-reduce:transition-none",
            showFilters ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-(--color-border) px-4 py-3 [&>[data-ds-component=filter-bar]]:w-full">
              {filters}
            </div>
          </div>
        </div>
      ) : null}
      <div className="divide-y divide-(--color-border) sm:hidden">
        {loading ? (
          Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="space-y-2 p-4">
              <DSkeleton height={16} width="70%" />
              <DSkeleton height={12} width="50%" />
              <DSkeleton height={12} width="40%" />
            </div>
          ))
        ) : data.length === 0 ? (
          <div className="px-4 py-16 text-center text-sm text-(--color-text-muted)">
            {resolvedEmpty}
          </div>
        ) : (
          data.map((row, index) => (
            <div
              key={getKey(row, index)}
              onClick={() => onRowClick?.(row)}
              style={animate ? ({ "--i": index } as CSSProperties) : undefined}
              className={cn(
                animate && "ds-row-in",
                "p-4",
                onRowClick &&
                  "cursor-pointer active:bg-(--color-surface-muted)/30",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  {columns.slice(0, 2).map((column, columnIndex) => (
                    <div
                      key={String(column.key)}
                      className={
                        columnIndex === 0
                          ? "truncate text-sm font-medium text-(--color-text)"
                          : "mt-0.5 truncate text-xs text-(--color-text-muted)"
                      }
                    >
                      {renderValue(column, row, index)}
                    </div>
                  ))}
                </div>
                {hasActions ? (
                  <div onClick={(event) => event.stopPropagation()}>
                    {renderActions(row, index)}
                  </div>
                ) : null}
              </div>
              {columns.length > 2 ? (
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {columns.slice(2).map((column) => (
                    <div key={String(column.key)} className="text-xs">
                      <span className="text-(--color-text-muted)">
                        {column.label}:{" "}
                      </span>
                      <span className="font-medium text-(--color-text)">
                        {renderValue(column, row, index)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-(--color-border) bg-(--color-surface-muted)/40">
              {columns.map((column, columnIndex) => (
                <th
                  key={String(column.key)}
                  style={column.width ? { width: column.width } : undefined}
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-xs font-semibold text-(--color-text-muted)",
                    columnIndex === 0 && "pl-6",
                    columnIndex === columns.length - 1 && !hasActions && "pr-6",
                    alignmentClass(column),
                  )}
                >
                  <button
                    type="button"
                    disabled={!column.sortable}
                    onClick={() => changeSort(column)}
                    className={cn(
                      "inline-flex appearance-none items-center gap-1 border-0 bg-transparent p-0 text-inherit outline-none",
                      column.sortable &&
                        "cursor-pointer hover:text-(--color-text) focus-visible:ring-2 focus-visible:ring-(--color-focus)/25",
                    )}
                  >
                    {column.label}
                    {column.sortable && sortBy === String(column.key) ? (
                      direction === "asc" ? (
                        <ArrowUpIcon />
                      ) : (
                        <ArrowDownIcon />
                      )
                    ) : null}
                  </button>
                </th>
              ))}
              {hasActions ? (
                <th className="w-20 py-3 pl-4 pr-6 text-right text-xs font-semibold text-(--color-text-muted)">
                  {t("dataTable.actions")}
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }, (_, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="border-b border-(--color-border)/60 last:border-0"
                  >
                    {columns.map((column, columnIndex) => (
                      <td key={String(column.key)} className="px-4 py-3">
                        <DSkeleton
                          height={12}
                          width={columnIndex === 0 ? "70%" : "50%"}
                        />
                      </td>
                    ))}
                    {hasActions ? (
                      <td className="px-4 py-3">
                        <DSkeleton height={24} width={24} />
                      </td>
                    ) : null}
                  </tr>
                ))
              : data.map((row, rowIndex) => (
                  <tr
                    key={getKey(row, rowIndex)}
                    onClick={() => onRowClick?.(row)}
                    style={animate ? ({ "--i": rowIndex } as CSSProperties) : undefined}
                    className={cn(
                      animate && "ds-row-in",
                      "border-b border-(--color-border)/60 last:border-0 hover:bg-(--color-surface-muted)/35",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    {columns.map((column, columnIndex) => (
                      <td
                        key={String(column.key)}
                        className={cn(
                          "px-4 py-3",
                          columnIndex === 0 && "pl-6",
                          columnIndex === columns.length - 1 &&
                            !hasActions &&
                            "pr-6",
                          alignmentClass(column),
                        )}
                      >
                        {renderValue(column, row, rowIndex)}
                      </td>
                    ))}
                    {hasActions ? (
                      <td
                        className="py-3 pl-4 pr-6 text-right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {renderActions(row, rowIndex)}
                      </td>
                    ) : null}
                  </tr>
                ))}
            {!loading && data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (hasActions ? 1 : 0)}
                  className="px-4 py-16 text-center text-sm text-(--color-text-muted)"
                >
                  {resolvedEmpty}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {pagination ? (
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-(--color-border) px-4 py-3 text-xs text-(--color-text-muted) sm:flex-row">
          <div className="flex items-center gap-2">
            <span>{t("dataTable.showing")}</span>
            <PageSizeSelect
              value={pagination.pageSize}
              onChange={onPageSizeChange}
              options={pageSizeOptions}
            />
            <span>{t("dataTable.ofData", { total: pagination.total })}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={t("pagination.previous")}
              disabled={pagination.page <= 1}
              onClick={() => onPageChange?.(pagination.page - 1)}
              className="cursor-pointer grid size-8 appearance-none place-items-center rounded-md border-0 bg-transparent text-(--color-text-muted) outline-none hover:bg-(--color-surface-muted) focus-visible:ring-2 focus-visible:ring-(--color-focus)/25 disabled:opacity-40"
            >
              <ChevronLeftIcon size={16} />
            </button>
            {getPaginationPages(pagination.page, totalPages).map((page) => (
              <button
                key={page}
                type="button"
                aria-label={t("pagination.page", { page })}
                onClick={() => onPageChange?.(page)}
                className={cn(
                  "cursor-pointer grid size-8 appearance-none place-items-center rounded-md border-0 bg-transparent outline-none transition-colors focus-visible:ring-2 focus-visible:ring-(--color-focus)/25",
                  page === pagination.page
                    ? "bg-(--color-brand) text-(--color-brand-foreground)"
                    : "text-(--color-text) hover:bg-(--color-surface-muted)",
                )}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              aria-label={t("pagination.next")}
              disabled={pagination.page >= totalPages}
              onClick={() => onPageChange?.(pagination.page + 1)}
              className="cursor-pointer grid size-8 appearance-none place-items-center rounded-md border-0 bg-transparent text-(--color-text-muted) outline-none hover:bg-(--color-surface-muted) focus-visible:ring-2 focus-visible:ring-(--color-focus)/25 disabled:opacity-40"
            >
              <ChevronRightIcon size={16} />
            </button>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
