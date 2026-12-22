/** Outcome of reading something a visitor typed: the value, or a sentence saying what is wrong with it. */
export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

/** Wraps a value as a successful result. */
export const success = <T>(value: T): Result<T> => ({ ok: true, value });

/** Wraps a message as a failed result. */
export const failure = (error: string): { ok: false; error: string } => ({
  ok: false,
  error,
});
