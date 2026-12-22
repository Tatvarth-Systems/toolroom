import { cn } from "@/lib/utils";

import { STRENGTH_NAMES, type StrengthLevel } from "./guess-time";

const BAR_COLORS: Record<StrengthLevel, string> = {
  0: "bg-danger",
  1: "bg-danger",
  2: "bg-warning",
  3: "bg-success",
  4: "bg-success",
};

const TEXT_COLORS: Record<StrengthLevel, string> = {
  0: "text-danger",
  1: "text-danger",
  2: "text-warning",
  3: "text-success",
  4: "text-success",
};

/** Five-step strength bar with its grade in words, so colour is never the only sign. */
export const StrengthMeter = ({
  level,
  note,
}: {
  level: StrengthLevel;
  /** Text after the grade, e.g. "104 bits". */
  note?: string;
}) => (
  <div className="space-y-2">
    <div className="flex gap-1" aria-hidden="true">
      {Object.keys(STRENGTH_NAMES).map((step) => (
        <span
          key={step}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors",
            Number(step) <= level ? BAR_COLORS[level] : "bg-border",
          )}
        />
      ))}
    </div>
    <p className="text-sm">
      <span className={cn("font-semibold", TEXT_COLORS[level])}>
        {STRENGTH_NAMES[level]}
      </span>
      {note && <span className="text-muted"> · {note}</span>}
    </p>
  </div>
);
