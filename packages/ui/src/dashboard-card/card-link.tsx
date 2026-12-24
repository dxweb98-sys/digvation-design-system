import type { ReactNode } from "react";
import { cn } from "../cn";
import { ChevronRightIcon } from "../internal/icons";

export interface CardLinkProps {
  children: ReactNode;
  /** Renders a link when set, otherwise a button. */
  href?: string;
  onClick?: () => void;
  className?: string;
}

const CLASS =
  "cursor-pointer inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium leading-[13px] text-(--color-brand) no-underline transition-colors duration-(--motion-duration-fast) hover:bg-(--color-brand)/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus)/25";

/** Small "Lihat semua" link for a card header (`DChartFrame` `action`). */
export function DCardLink({ children, href, onClick, className }: CardLinkProps) {
  const content = (
    <>
      {children}
      <ChevronRightIcon aria-hidden="true" className="size-3" />
    </>
  );
  return href ? (
    <a data-ds-component="card-link" href={href} onClick={onClick} className={cn(CLASS, className)}>
      {content}
    </a>
  ) : (
    <button data-ds-component="card-link" type="button" onClick={onClick} className={cn("border-0 bg-transparent", CLASS, className)}>
      {content}
    </button>
  );
}
