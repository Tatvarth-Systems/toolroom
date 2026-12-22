import {
  formatBytes,
  positionToLineColumn,
  type JsonError,
} from "../json-formatter/logic";

/** Outcome of reading code: the value, or what is wrong and where. */
export type CodeResult<T> =
  { ok: true; value: T } | { ok: false; error: JsonError };

/** Builds a failed result that points at a character of the input. */
export const failureAt = (
  text: string,
  offset: number,
  message: string,
): { ok: false; error: JsonError } => ({
  ok: false,
  error: { message, ...positionToLineColumn(text, offset) },
});

/** Says how much smaller a result is, e.g. "12.0 KB → 9.0 KB, 25% smaller". */
export const describeSavings = (before: number, after: number): string => {
  const sizes = `${formatBytes(before)} → ${formatBytes(after)}`;
  const saved = Math.round((1 - after / before) * 100);
  return saved > 0 ? `${sizes}, ${saved}% smaller` : sizes;
};
