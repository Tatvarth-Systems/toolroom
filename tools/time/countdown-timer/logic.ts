/** Lengths offered as buttons, in minutes. */
export const PRESETS = [1, 3, 5, 10, 15, 30, 60];

/** Joins hours, minutes and seconds into milliseconds. */
export const toMs = (hours: number, minutes: number, seconds: number): number =>
  (hours * 3600 + minutes * 60 + seconds) * 1000;

/** Splits milliseconds into the text of the hour, minute and second fields. */
export const toFields = (
  ms: number,
): { hours: string; minutes: string; seconds: string } => {
  const total = Math.round(ms / 1000);
  return {
    hours: String(Math.floor(total / 3600)),
    minutes: String(Math.floor((total % 3600) / 60)),
    seconds: String(total % 60),
  };
};
