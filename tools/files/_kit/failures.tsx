import type { Failure } from "./types";

/** Lists files that couldn't be finished, with the reason for each. */
export const Failures = ({ items }: { items: readonly Failure[] }) =>
  items.length > 0 && (
    <ul
      role="alert"
      className="max-h-60 space-y-1 overflow-y-auto rounded-lg border border-danger/40 px-4 py-3 text-sm"
    >
      {items.map(({ name, reason }, index) => (
        <li key={index}>
          <span className="font-medium break-all">{name}:</span>{" "}
          <span className="text-danger">{reason}</span>
        </li>
      ))}
    </ul>
  );
