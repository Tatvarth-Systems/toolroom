import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Moves through the rows of a list. */
export const RowPicker = ({
  index,
  count,
  name,
  onChange,
}: {
  index: number;
  count: number;
  /** What the row is about, such as the person's name. */
  name: string;
  onChange: (index: number) => void;
}) => (
  <div className="flex min-w-0 items-center gap-2">
    <Button
      variant="secondary"
      size="icon"
      aria-label="Previous"
      disabled={index <= 0}
      onClick={() => onChange(index - 1)}
    >
      <ChevronLeft aria-hidden="true" />
    </Button>
    <p className="min-w-0 truncate text-sm" aria-live="polite">
      <span className="text-muted tabular-nums">
        {count ? index + 1 : 0} of {count}
      </span>{" "}
      {name}
    </p>
    <Button
      variant="secondary"
      size="icon"
      aria-label="Next"
      disabled={index >= count - 1}
      onClick={() => onChange(index + 1)}
    >
      <ChevronRight aria-hidden="true" />
    </Button>
  </div>
);
