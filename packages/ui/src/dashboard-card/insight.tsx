import { useId, type FormEvent, type ReactNode } from "react";
import { cn } from "../cn";
import { ArrowUpIcon } from "../internal/icons";

export interface FindingItem {
  id: string;
  text: ReactNode;
  /** Colour of the marker. Default neutral. */
  tone?: "positive" | "negative" | "neutral";
}

const DOT = { positive: "bg-(--color-success)", negative: "bg-(--color-danger)", neutral: "bg-(--color-neutral-dot)" };

/** Short findings, one per row with a coloured marker. */
export function DFindingList({ items, "aria-label": ariaLabel }: { items: readonly FindingItem[]; "aria-label": string }) {
  return (
    <ul data-ds-component="finding-list" aria-label={ariaLabel} className="m-0 flex list-none flex-col p-0">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-2.5 border-b border-(--color-border) py-2.5 text-sm text-(--color-text) last:border-b-0">
          <span aria-hidden="true" className={cn("mt-[6px] size-2 shrink-0 rounded-full", DOT[item.tone ?? "neutral"])} />
          <span className="min-w-0">{item.text}</span>
        </li>
      ))}
    </ul>
  );
}

export interface AskBoxProps {
  label: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  /** Accessible name of the send button. */
  submitLabel: string;
  suggestions?: readonly string[];
  /** Called with the chosen suggestion; by default the suggestion is sent through `onSubmit`. */
  onSuggestion?: (suggestion: string) => void;
  /** Small note under the suggestions. */
  note?: ReactNode;
}

/** Question field with a send button, suggestion pills and a note. Presentation only: the consumer answers. */
export function DAskBox({ label, value, onValueChange, onSubmit, placeholder, submitLabel, suggestions, onSuggestion, note }: AskBoxProps) {
  const id = useId();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  };
  return (
    <form data-ds-component="ask-box" onSubmit={submit} className="flex flex-col gap-2.5">
      <label htmlFor={id} className="text-xs text-(--color-text-muted)">{label}</label>
      <div className="flex items-center gap-2 rounded-[10px] border border-(--color-border) bg-(--color-surface) py-2 pl-3.5 pr-2 focus-within:ring-2 focus-within:ring-(--color-focus)/25">
        <input id={id} value={value} onChange={(e) => onValueChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-(--color-text) outline-none placeholder:text-(--color-neutral-dot)" />
        <button type="submit" aria-label={submitLabel} className="cursor-pointer inline-flex size-7 shrink-0 items-center justify-center rounded-lg border-0 bg-(--color-brand) text-(--color-brand-foreground) hover:bg-(--color-brand-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus)/40">
          <ArrowUpIcon aria-hidden="true" className="size-3.5" />
        </button>
      </div>
      {suggestions?.length ? (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => (onSuggestion ? onSuggestion(s) : onSubmit(s))} className="cursor-pointer rounded-full border-0 bg-(--color-surface-muted) px-3 py-1.5 text-xs leading-[15px] text-(--color-text) hover:bg-(--color-border) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus)/25">
              {s}
            </button>
          ))}
        </div>
      ) : null}
      {note ? <p className="m-0 text-xs text-(--color-text-muted)">{note}</p> : null}
    </form>
  );
}

export interface AnswerPanelProps {
  summary: ReactNode;
  detail?: ReactNode;
  next?: ReactNode;
  action?: ReactNode;
}

/** Answer under an `DAskBox`: soft blue panel with the short answer, its detail and what comes next. */
export function DAnswerPanel({ summary, detail, next, action }: AnswerPanelProps) {
  return (
    <div data-ds-component="answer-panel" role="status" className="flex flex-col gap-2 rounded-xl bg-(--color-info-soft) p-4">
      <p className="m-0 text-sm font-medium text-(--color-text)">{summary}</p>
      {detail ? <p className="m-0 text-sm text-(--color-text)">{detail}</p> : null}
      {next ? <p className="m-0 text-xs text-(--color-text-muted)">{next}</p> : null}
      {action ? <div className="-ml-2.5">{action}</div> : null}
    </div>
  );
}
