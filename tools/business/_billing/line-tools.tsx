import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

/** The top of an item's card: its number and amount, with buttons to move or remove it. */
export const LineHeader = ({
  index,
  count,
  amount,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  amount: string;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) => {
  const name = `item ${index + 1}`;
  return (
    <div className="flex min-h-9 items-center gap-1">
      <p className="mr-auto text-sm font-medium">
        Item {index + 1}
        <span className="ml-2 font-normal text-muted tabular-nums">
          {amount}
        </span>
      </p>
      {count > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Move ${name} up`}
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            <ChevronUp aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Move ${name} down`}
            disabled={index === count - 1}
            onClick={() => onMove(1)}
          >
            <ChevronDown aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${name}`}
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </>
      )}
    </div>
  );
};

/** Swaps a line with its neighbour and returns the new list. */
export const moveLine = <T,>(
  lines: readonly T[],
  index: number,
  by: -1 | 1,
): T[] => {
  const next = [...lines];
  [next[index], next[index + by]] = [next[index + by], next[index]];
  return next;
};
