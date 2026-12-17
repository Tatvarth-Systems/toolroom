import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Wraps a form control with its label, and a hint or error line below it. */
export const Field = ({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  /** Id of the control inside; the message gets `<id>-message`. */
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={cn("space-y-1.5", className)}>
    <label htmlFor={id} className="block text-sm font-medium">
      {label}
    </label>
    {children}
    {(error || hint) && (
      <p
        id={`${id}-message`}
        className={cn(
          "text-xs leading-relaxed",
          error ? "text-danger" : "text-muted",
        )}
      >
        {error ?? hint}
      </p>
    )}
  </div>
);
