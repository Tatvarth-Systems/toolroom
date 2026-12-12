import { cn } from "@/lib/utils";

type StatProps = { label: string; value: string | number; className?: string };

/** Renders a labelled number, used by tools that report counts or measurements. */
export const Stat = ({ label, value, className }: StatProps) => (
  <div
    className={cn(
      "rounded-lg border border-border bg-surface px-4 py-3",
      className,
    )}
  >
    <div className="font-mono text-2xl font-semibold tabular-nums">{value}</div>
    <div className="mt-0.5 text-xs text-muted">{label}</div>
  </div>
);
