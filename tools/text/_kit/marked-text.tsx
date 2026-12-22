import { cn } from "@/lib/utils";

/** How strongly a stretch of text is marked. */
export type MarkTone = "danger" | "warning" | "accent";

/** A stretch of text, marked or plain; `title` explains the mark on hover. */
export type MarkedPart = { text: string; tone?: MarkTone; title?: string };

const TONES: Record<MarkTone, string> = {
  danger: "bg-danger/15 text-foreground decoration-danger",
  warning: "bg-warning-soft text-foreground decoration-warning",
  accent: "bg-accent-soft text-foreground decoration-accent",
};

/** Parts drawn at most, so a huge document can't freeze the page. */
const MAX_PARTS = 5000;

/** Shows text with some stretches highlighted, keeping its line breaks. */
export const MarkedText = ({
  parts,
  label,
  className,
}: {
  parts: readonly MarkedPart[];
  /** Read out by screen readers to say what the box shows. */
  label: string;
  className?: string;
}) => (
  <div
    role="region"
    aria-label={label}
    tabIndex={0}
    className={cn(
      "max-h-96 overflow-auto rounded-md border border-border bg-surface-muted/40 p-3 text-[0.9375rem] leading-7 break-words whitespace-pre-wrap",
      className,
    )}
  >
    {parts.slice(0, MAX_PARTS).map(({ text, tone, title }, index) =>
      tone ? (
        <mark
          key={index}
          title={title}
          className={cn(
            "rounded-sm underline decoration-2 underline-offset-4",
            TONES[tone],
          )}
        >
          {text}
        </mark>
      ) : (
        text
      ),
    )}
    {parts.length > MAX_PARTS && (
      <span className="text-muted"> … (the rest is not shown)</span>
    )}
  </div>
);
