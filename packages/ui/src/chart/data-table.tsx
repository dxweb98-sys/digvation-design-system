import type { ReactNode } from "react";
import { cn } from "../cn";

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
  positive: "text-(--color-success)",
  negative: "text-(--color-danger)",
  muted: "text-(--color-text-muted)",
};

function isTonal(cell: ChartDataCell): cell is { text: ReactNode; tone?: ChartDataTone } {
  return typeof cell === "object" && cell !== null && "text" in (cell as object);
}

/** Per-period data under a chart: muted header, rows with a hairline, optional green/red/muted cell tones. Put it inside `DChartFrame`. */
export function DChartDataTable({ columns, rows, className, "aria-label": ariaLabel }: ChartDataTableProps) {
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
                  <td key={c.id} className={cn("px-2.5 py-2.5 text-[13px] tabular-nums", tone ? TONE[tone] : "text-(--color-text)", c.align === "right" && "text-right")}>
                    {isTonal(cell) ? cell.text : cell}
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
