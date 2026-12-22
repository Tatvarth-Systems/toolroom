import {
  CircleAlert,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { byLevel, worst, type Finding, type Level } from "./findings";

const LOOKS: Record<Level, { icon: LucideIcon; box: string; mark: string }> = {
  alarm: {
    icon: CircleAlert,
    box: "border-danger/40 bg-danger-soft",
    mark: "text-danger",
  },
  caution: {
    icon: TriangleAlert,
    box: "border-warning/40 bg-warning-soft",
    mark: "text-warning",
  },
  note: { icon: Info, box: "border-border", mark: "text-muted" },
};

/** Sums up what was found and explains each sign. It never says that something is safe. */
export const FindingList = ({
  findings,
  nothing,
}: {
  findings: readonly Finding[];
  /** Said when there is no warning sign, with what that doesn't mean. */
  nothing: string;
}) => {
  const level = worst(findings);
  return (
    <div className="space-y-3">
      <p
        className={cn(
          "font-semibold",
          level ? LOOKS[level].mark : "text-foreground",
        )}
      >
        {level === "alarm"
          ? "Strong warning signs"
          : level === "caution"
            ? "Something to look at"
            : "No warning signs found"}
      </p>
      {!level && <p className="text-sm text-muted">{nothing}</p>}
      <ul className="space-y-2">
        {byLevel(findings).map(({ level: kind, title, detail }) => {
          const { icon: Icon, box, mark } = LOOKS[kind];
          return (
            <li
              key={title}
              className={cn("flex gap-3 rounded-lg border px-4 py-3", box)}
            >
              <Icon
                className={cn("mt-0.5 size-4 shrink-0", mark)}
                aria-hidden="true"
              />
              <div className="min-w-0 text-sm">
                <p className="font-medium break-words">{title}</p>
                <p className="break-words text-muted">{detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
