import { CircleAlert, CircleCheck, CircleX } from "lucide-react";

import { cn } from "@/lib/utils";

/** One finding of a check: something missing or wrong, something to improve, or something that is fine. */
export type Check = { level: "missing" | "advice" | "good"; text: string };

const MARKS = {
  missing: { Icon: CircleX, tone: "text-danger", label: "Problem" },
  advice: { Icon: CircleAlert, tone: "text-warning", label: "Advice" },
  good: { Icon: CircleCheck, tone: "text-success", label: "Good" },
} as const;

/** Lists findings with a mark for each, under a heading. */
export const CheckList = ({
  title = "Checks",
  checks,
}: {
  title?: string;
  checks: readonly Check[];
}) =>
  checks.length > 0 && (
    <section aria-label={title} className="space-y-2">
      <h2 className="font-sans text-sm font-medium tracking-normal">{title}</h2>
      <ul className="space-y-1.5 text-sm">
        {checks.map(({ level, text }) => {
          const { Icon, tone, label } = MARKS[level];
          return (
            <li key={text} className="flex items-start gap-2">
              <Icon
                className={cn("mt-0.5 size-4 shrink-0", tone)}
                aria-label={label}
              />
              <span className="min-w-0 wrap-anywhere">{text}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
