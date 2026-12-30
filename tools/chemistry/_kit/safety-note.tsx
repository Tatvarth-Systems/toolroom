import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

/** A warning that stays in view beside the result. */
export const SafetyNote = ({ children }: { children: ReactNode }) => (
  <div
    role="note"
    className="flex gap-3 rounded-card border border-warning/40 bg-warning-soft px-4 py-3 text-sm leading-relaxed"
  >
    <TriangleAlert
      aria-hidden="true"
      className="mt-0.5 size-4 shrink-0 text-warning"
    />
    <div>{children}</div>
  </div>
);
