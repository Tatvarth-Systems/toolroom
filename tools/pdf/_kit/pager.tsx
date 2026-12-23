"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Steps through pages or sheets: back, "Page 1 of 3", forward. */
export const Pager = ({
  kind,
  index,
  count,
  onChange,
}: {
  /** What is counted, e.g. "Page". */
  kind: string;
  index: number;
  count: number;
  onChange: (index: number) => void;
}) =>
  count > 1 && (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Previous ${kind.toLowerCase()}`}
        disabled={index === 0}
        onClick={() => onChange(index - 1)}
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <span className="text-sm tabular-nums" aria-live="polite">
        {kind} {index + 1} of {count}
      </span>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Next ${kind.toLowerCase()}`}
        disabled={index === count - 1}
        onClick={() => onChange(index + 1)}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  );
