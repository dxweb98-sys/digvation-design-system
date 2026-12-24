export type ChartTone =
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "sky"
  | "mint"
  | "yellow"
  | "lavender"
  | "coral"
  | "neutral";

/** Series colours come from semantic tokens only. */
export const CHART_TONE_VAR: Record<ChartTone, string> = {
  brand: "var(--color-brand)",
  success: "var(--color-success)",
  warning: "var(--color-warning)",
  danger: "var(--color-danger)",
  info: "var(--color-info)",
  sky: "var(--color-accent-sky)",
  mint: "var(--color-accent-mint)",
  yellow: "var(--color-accent-yellow)",
  lavender: "var(--color-accent-lavender)",
  coral: "var(--color-accent-coral)",
  neutral: "var(--color-neutral-dot)",
};

export const DEFAULT_TONE_SEQUENCE: readonly ChartTone[] = ["brand", "yellow", "coral", "mint", "sky", "lavender", "info", "neutral"];

export function toneColor(tone: ChartTone | undefined, index: number): string {
  return CHART_TONE_VAR[tone ?? DEFAULT_TONE_SEQUENCE[index % DEFAULT_TONE_SEQUENCE.length]];
}
