// Forgives binary-float noise, so 45 of 60 at 75% counts as exactly enough.
const TINY = 1e-9;

export type Attendance = {
  percent: number;
  ok: boolean;
  /** Classes that can be missed in a row from now without falling below the requirement. */
  canMiss: number;
  /** Classes to attend in a row to get back up to it; undefined when no number is enough. */
  mustAttend: number | undefined;
};

/** Compares attendance so far with the required percentage. */
export const checkAttendance = (
  attended: number,
  held: number,
  required: number,
): Attendance => {
  const percent = (attended / held) * 100;
  const gap = required * held - 100 * attended;
  const ok = gap <= TINY;
  return {
    percent,
    ok,
    canMiss: ok ? Math.floor(-gap / required + TINY) : 0,
    mustAttend: ok
      ? 0
      : required >= 100
        ? undefined
        : Math.ceil(gap / (100 - required) - TINY),
  };
};

export type TermPlan = {
  /** Attendance if every remaining class is attended. */
  best: number;
  /** Remaining classes that must be attended; more than there are when it can't be done. */
  attend: number;
  /** Remaining classes that can be missed. */
  miss: number;
  possible: boolean;
};

/** Plans the rest of the term, given how many classes are still to be held. */
export const planTerm = (
  attended: number,
  held: number,
  left: number,
  required: number,
): TermPlan => {
  const total = held + left;
  const attend = Math.max(
    0,
    Math.ceil((required * total) / 100 - TINY) - attended,
  );
  return {
    best: ((attended + left) / total) * 100,
    attend,
    miss: Math.max(0, left - attend),
    possible: attend <= left,
  };
};
