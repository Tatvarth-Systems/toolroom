import { cn } from "@/lib/utils";
import { formatNumber } from "@/tools/text/_kit/format";

/** Shows how full a limit is, in words and as a bar. */
export const LimitBar = ({
  label,
  count,
  limit,
  unit = "characters",
  note,
}: {
  label: string;
  count: number;
  limit: number;
  /** What is counted, in the plural. */
  unit?: string;
  note?: string;
}) => {
  const over = count - limit;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span
          className={cn(
            "tabular-nums",
            over > 0 ? "font-medium text-danger" : "text-muted",
          )}
        >
          {formatNumber(count)} / {formatNumber(limit)}
          <span className="sr-only"> {unit}</span>
          {over > 0 && ` (${formatNumber(over)} over)`}
        </span>
      </div>
      <div
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted"
        aria-hidden="true"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width]",
            over > 0
              ? "bg-danger"
              : count > limit * 0.9
                ? "bg-warning"
                : "bg-success",
          )}
          style={{ width: `${Math.min(100, (count / limit) * 100)}%` }}
        />
      </div>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
};
