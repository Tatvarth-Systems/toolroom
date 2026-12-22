import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export type ValueItem = {
  label: string;
  value: string;
  /** Small text or a badge beside the label. */
  note?: ReactNode;
  highlighted?: boolean;
};

/** List of labelled results, each with its own Copy button. */
export const ValueList = ({ items }: { items: readonly ValueItem[] }) => (
  <dl className="divide-y divide-border rounded-lg border border-border">
    {items.map(({ label, value, note, highlighted }) => (
      <div
        key={label}
        className={cn(
          "flex items-center gap-3 px-3 py-2",
          highlighted && "bg-success-soft",
        )}
      >
        <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
          <dt className="flex shrink-0 flex-wrap items-center gap-2 text-sm text-muted sm:w-44">
            {label}
            {note}
          </dt>
          <dd className="min-w-0 font-mono text-[13px] leading-5 break-all">
            {value}
          </dd>
        </div>
        <CopyButton value={value} variant="ghost" />
      </div>
    ))}
  </dl>
);
