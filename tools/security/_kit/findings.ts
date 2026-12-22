/** How much a sign weighs: a strong warning, something to look at, or only worth knowing. */
export type Level = "alarm" | "caution" | "note";

export type Finding = { level: Level; title: string; detail: string };

const ORDER: readonly Level[] = ["alarm", "caution", "note"];

/** Puts the most serious signs first. */
export const byLevel = (findings: readonly Finding[]): Finding[] =>
  findings.toSorted((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level));

/** Returns the most serious level that was found, leaving out mere notes. */
export const worst = (
  findings: readonly Finding[],
): "alarm" | "caution" | undefined =>
  findings.some(({ level }) => level === "alarm")
    ? "alarm"
    : findings.some(({ level }) => level === "caution")
      ? "caution"
      : undefined;
