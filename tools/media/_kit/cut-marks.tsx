"use client";

import { Scissors, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import { writeTime } from "./clock";

/** Sets a cut where the player is, and lists all cuts to take them back. */
export const CutMarks = ({
  marks,
  now,
  onChange,
}: {
  marks: readonly number[];
  /** Where the player is, in seconds. */
  now: number;
  onChange: (marks: number[]) => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <Button
      variant="secondary"
      onClick={() =>
        onChange(
          [...new Set([...marks, Math.round(now * 100) / 100])]
            .filter((time) => time > 0)
            .sort((a, b) => a - b),
        )
      }
    >
      <Scissors aria-hidden="true" />
      Cut here
    </Button>
    {marks.map((mark) => (
      <Button
        key={mark}
        variant="secondary"
        size="sm"
        aria-label={`Remove the cut at ${writeTime(mark, 1)}`}
        onClick={() => onChange(marks.filter((time) => time !== mark))}
      >
        {writeTime(mark, 1)}
        <X aria-hidden="true" />
      </Button>
    ))}
  </div>
);
