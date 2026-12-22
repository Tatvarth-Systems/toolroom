export const KM_PER_MILE = 1.609344;

export const DISTANCES = [
  { value: "5", label: "5 km" },
  { value: "10", label: "10 km" },
  { value: "21.0975", label: "Half marathon (21.1 km)" },
  { value: "42.195", label: "Marathon (42.2 km)" },
] as const;

/** Joins hours, minutes and seconds into seconds. */
export const toSeconds = (
  hours: number,
  minutes: number,
  seconds: number,
): number => hours * 3600 + minutes * 60 + seconds;

/** Writes seconds as a running time, e.g. "5:30" or "1:56:02". */
export const formatTime = (total: number): string => {
  const rounded = Math.round(total);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = String(rounded % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
};

/** Lists the time at the end of each kilometre or mile at an even pace, thinned out over long distances. */
export const splits = (
  distance: number,
  secondsPerUnit: number,
): { at: number; time: number }[] => {
  const step = distance > 50 ? Math.ceil(distance / 50) : 1;
  const marks: number[] = [];
  for (let at = step; at < distance - 1e-9; at += step) marks.push(at);
  return [...marks, distance].map((at) => ({ at, time: at * secondsPerUnit }));
};

/** Predicts a race time from another race with Riegel's formula, which allows for slowing down as distance grows. */
export const predictTime = (
  seconds: number,
  distance: number,
  target: number,
): number => seconds * (target / distance) ** 1.06;
