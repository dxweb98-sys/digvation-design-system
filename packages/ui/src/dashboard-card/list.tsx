import { Children, type ReactNode } from "react";
import { cn } from "../cn";
import { ChartScrollArea } from "../chart/chart-parts";

export interface ListRowProps {
  /** Icon inside a soft round tile. */
  icon?: ReactNode;
  /** Rank number inside a neutral round tile, e.g. "01". Ignored when `icon` is set. */
  rank?: ReactNode;
  title: ReactNode;
  /** Next to the title, e.g. a status chip. */
  status?: ReactNode;
  detail?: ReactNode;
  /** Right aligned figure. */
  value?: ReactNode;
  className?: string;
}

/** One row of a dashboard list card: tile, title with optional status, detail line and a value. */
export function DListRow({ icon, rank, title, status, detail, value, className }: ListRowProps) {
  return (
    <div data-ds-component="list-row" className={cn("flex items-center gap-3 py-3", className)}>
      {icon ? (
        <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-(--color-info-soft) text-(--color-info-soft-text) [&_svg]:size-4">
          {icon}
        </span>
      ) : rank !== undefined ? (
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-(--color-surface-muted) text-xs font-medium text-(--color-brand)">{rank}</span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 truncate text-sm text-(--color-text)">{title}</span>
          {status}
        </div>
        {detail ? <span className="truncate text-xs text-(--color-text-muted)">{detail}</span> : null}
      </div>
      {value ? <span className="shrink-0 text-sm tabular-nums text-(--color-text)">{value}</span> : null}
    </div>
  );
}

export interface CardListProps {
  "aria-label": string;
  /** px before the list scrolls with the fade and scroll hint. Default 296. */
  maxHeight?: number;
  children: ReactNode;
}

/** Scrollable list for a card body, with the bottom fade and thin scroll marker used by the chart legends. */
export function DCardList({ children, maxHeight = 296, "aria-label": ariaLabel }: CardListProps) {
  return (
    <ChartScrollArea maxHeight={maxHeight} rowCount={Children.count(children)} aria-label={ariaLabel}>
      <div data-ds-component="card-list" role="list" className="flex flex-col">
        {Children.map(children, (child) => (
          <div role="listitem" className="border-b border-(--color-border) last:border-b-0">{child}</div>
        ))}
      </div>
    </ChartScrollArea>
  );
}
