import type { HTMLAttributes } from 'react';
import { cn } from '../cn';

export type BadgeVariant = 'default' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'danger' | 'outline';
/** `tint` keeps the original translucent look; `soft` is the status chip (tinted surface, dark text, coloured dot). */
export type BadgeTone = 'tint' | 'soft';
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Visual tone. `soft` applies to default, success, warning, danger and info; other variants keep `tint`. Default: `tint`. */
  tone?: BadgeTone;
  dot?: boolean;
  dotClassName?: string;
}
const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]',
  primary: 'bg-[var(--color-brand)]/10 text-[var(--color-brand)]',
  secondary: 'bg-[var(--color-text)]/7 text-[var(--color-text)]',
  info: 'bg-[var(--color-info)]/10 text-[var(--color-info)]',
  success: 'bg-[var(--color-success)]/10 text-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]/10 text-[var(--color-warning)]',
  danger: 'bg-[var(--color-danger)]/10 text-[var(--color-danger)]',
  outline: 'border border-[var(--color-border)] bg-transparent text-[var(--color-text)]',
};
const softClasses: Partial<Record<BadgeVariant, { surface: string; dot: string }>> = {
  default: { surface: 'bg-(--color-neutral-soft) text-(--color-neutral-soft-text)', dot: 'bg-(--color-neutral-dot)' },
  success: { surface: 'bg-(--color-success-soft) text-(--color-success-soft-text)', dot: 'bg-(--color-success)' },
  warning: { surface: 'bg-(--color-warning-soft) text-(--color-warning-soft-text)', dot: 'bg-(--color-warning)' },
  danger: { surface: 'bg-(--color-danger-soft) text-(--color-danger-soft-text)', dot: 'bg-(--color-danger)' },
  info: { surface: 'bg-(--color-info-soft) text-(--color-info-soft-text)', dot: 'bg-(--color-brand)' },
};
export function DBadge({ className, variant = 'default', tone = 'tint', dot = false, dotClassName, children, ...props }: BadgeProps) {
  const soft = tone === 'soft' ? softClasses[variant] : undefined;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full text-xs font-medium',
        soft ? cn(soft.surface, 'leading-[15px]', dot ? 'py-1 pl-2 pr-2.5' : 'px-2.5 py-1') : cn('px-2.5 py-0.5', variantClasses[variant]),
        className,
      )}
      data-tone={soft ? 'soft' : undefined}
      {...props}
    >
      {dot ? <span className={cn('size-1.5 rounded-full', soft ? soft.dot : 'bg-current', dotClassName)} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
