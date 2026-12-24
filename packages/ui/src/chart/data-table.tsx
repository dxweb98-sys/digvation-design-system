import type { ReactNode } from "react";
import { cn } from "../cn";
import { DeltaIcon } from "../internal/delta-icon";
import { useDLocalization } from "../localization";

export type ChartDataTone = "positive" | "negative" | "muted";
export type ChartDataCell = ReactNode | { text: ReactNode; tone?: ChartDataTone };
export interface ChartDataColumn {
  id: string;
  label: ReactNode;
  /** Column width in px. Without it the column shares the rest. */
  width?: number;
  align?: "left" | "right";
}
export interface ChartDataRow {
  id: string;
  cells: Record<string, ChartDataCell>;
}
export interface ChartDataTableProps {
  columns: readonly ChartDataColumn[];
  rows: readonly ChartDataRow[];
  /** Accessible name of the table. */
  "aria-label": string;
  className?: string;
}

const TONE: Record<ChartDataTone, string> = {
  positive: "",
  negative: "",
  muted: "text-(--color-text-muted)",
};

/** Up and down changes render as a soft pill with an arrow, like the delta of `DStatCard`. */
const PILL = {
  positive: "bg-(--color-success-soft) text-(--color-success-soft-text)",
  negative: "bg-(--color-danger-soft) text-(--color-danger-soft-text)",
};

function isTonal(cell: ChartDataCell): cell is { text: ReactNode; tone?: ChartDataTone } {
  return typeof cell === "object" && cell !== null && "text" in (cell as object);
}

/** Per-period data under a chart: muted header, rows with a hairline, optional green/red/muted cell tones. Put it inside `DChartFrame`. */
export function DChartDataTable({ columns, rows, className, "aria-label": ariaLabel }: ChartDataTableProps) {
  const { t } = useDLocalization();
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table data-ds-component="chart-data-table" aria-label={ariaLabel} className="w-full border-collapse text-left">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.id} scope="col" style={c.width ? { width: c.width } : undefined} className={cn("px-2.5 pb-2 pt-1 text-xs font-normal text-(--color-text-muted)", c.align === "right" && "text-right")}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-(--color-border)/60">
              {columns.map((c) => {
                const cell = row.cells[c.id];
                const tone = isTonal(cell) ? cell.tone : undefined;
                return (
                  <td key={c.id} className={cn("whitespace-nowrap px-2.5 py-2 text-[13px] tabular-nums", tone ? TONE[tone] : "text-(--color-text)", c.align === "right" && "text-right")}>
                    {isTonal(cell) && (tone === "positive" || tone === "negative") ? (
                      <span data-ds-part="delta" className={cn("inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-xs font-medium", PILL[tone])}>
                        <DeltaIcon direction={tone === "positive" ? "up" : "down"} />
                        <span className="sr-only">{t(tone === "positive" ? "statCard.up" : "statCard.down")} </span>
                        {cell.text}
                      </span>
                    ) : isTonal(cell) ? (
                      cell.text
                    ) : (
                      cell
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
