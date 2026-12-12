import { cn } from "@/lib/utils";

type StatProps = { label: string; value: string | number; className?: string };

/** Renders a labelled value as a dt/dd pair; place it inside a <dl>. */
export const Stat = ({ label, value, className }: StatProps) => (
  <div
    className={cn(
      "flex flex-col-reverse rounded-lg border border-border bg-surface px-4 py-3",
      className,
    )}
  >
    <dt className="mt-0.5 text-xs text-muted">{label}</dt>
    <dd className="font-display text-2xl font-semibold tabular-nums">
      {value}
    </dd>
  </div>
);
