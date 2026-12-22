/** A countdown kept as the moment it ends, so it stays right however rarely the page gets to run. */
export type Countdown =
  | { status: "idle" }
  | { status: "running"; endsAt: number; total: number }
  | { status: "paused"; left: number; total: number }
  | { status: "done"; endedAt: number; total: number };

export const IDLE: Countdown = { status: "idle" };

/** Starts a countdown of some milliseconds. */
export const begin = (total: number, now: number): Countdown => ({
  status: "running",
  endsAt: now + total,
  total,
});

/** Finds the milliseconds left, never below zero. */
export const leftOf = (state: Countdown, now: number): number =>
  state.status === "running"
    ? Math.max(0, state.endsAt - now)
    : state.status === "paused"
      ? state.left
      : 0;

/** Holds a running countdown where it is. */
export const pause = (state: Countdown, now: number): Countdown =>
  state.status === "running"
    ? { status: "paused", left: leftOf(state, now), total: state.total }
    : state;

/** Carries on from a pause. */
export const resume = (state: Countdown, now: number): Countdown =>
  state.status === "paused"
    ? { status: "running", endsAt: now + state.left, total: state.total }
    : state;

/** Gives a countdown more time; one that has finished starts again with just that. */
export const extend = (
  state: Countdown,
  extra: number,
  now: number,
): Countdown => {
  switch (state.status) {
    case "running":
      return {
        ...state,
        endsAt: state.endsAt + extra,
        total: state.total + extra,
      };
    case "paused":
      return { ...state, left: state.left + extra, total: state.total + extra };
    case "done":
      return begin(extra, now);
    case "idle":
      return state;
  }
};

/** Marks a running countdown as done once its end has passed. */
export const settle = (state: Countdown, now: number): Countdown =>
  state.status === "running" && now >= state.endsAt
    ? { status: "done", endedAt: state.endsAt, total: state.total }
    : state;

/** Writes milliseconds as a clock, e.g. "5:00" or "1:02:03". */
export const clockOf = (ms: number): string => {
  const total = Math.floor(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
};

/** Writes the time left, counting a started second as whole so the clock shows 0:00 only at the end. */
export const leftText = (ms: number): string =>
  clockOf(Math.ceil(ms / 1000) * 1000);
