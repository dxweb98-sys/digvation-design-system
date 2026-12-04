import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "../cn";

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export const DRadio = forwardRef<HTMLInputElement, RadioProps>(function DRadio(
  { className, ...props },
  ref,
) {
  return (
    <input
      data-ds-component="radio"
      ref={ref}
      type="radio"
      className={cn(
        "cursor-pointer size-4 accent-(--color-brand) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus)/20",
        className,
      )}
      {...props}
    />
  );
});
