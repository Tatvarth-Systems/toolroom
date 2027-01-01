/** How dark a dot must be against the paper to count as ink, on a scale of 255. */
const CONTRAST = 48;

/** Share of each edge that isn't looked at, because scans have shadows and punch holes there. */
const MARGIN = 0.04;

/** Finds the brightness that most of a page has, which is the paper. */
const paperTone = (tones: Uint8Array): number => {
  const counts = new Uint32Array(256);
  for (const tone of tones) counts[tone] += 1;
  let best = 255;
  for (let tone = 0; tone < 256; tone += 1)
    if (counts[tone] > counts[best]) best = tone;
  return best;
};

/** Measures how much of a page is covered with ink, from 0 to 1. Single specks, as scanners leave them, don't count. */
export const inkShare = ({
  data,
  width,
  height,
}: {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}): number => {
  const tones = new Uint8Array(width * height);
  for (let index = 0, at = 0; index < tones.length; index += 1, at += 4)
    tones[index] =
      0.299 * data[at] + 0.587 * data[at + 1] + 0.114 * data[at + 2];
  const paper = paperTone(tones);
  /** Whether a dot stands out from the paper, darker or lighter. */
  const isInk = (index: number) => Math.abs(tones[index] - paper) > CONTRAST;
  const [edgeX, edgeY] = [width, height].map((side) =>
    Math.max(1, Math.round(side * MARGIN)),
  );
  let ink = 0;
  let seen = 0;
  for (let y = edgeY; y < height - edgeY; y += 1)
    for (let x = edgeX; x < width - edgeX; x += 1) {
      const index = y * width + x;
      seen += 1;
      if (!isInk(index)) continue;
      let neighbours = 0;
      for (const step of [-width, -1, 1, width])
        if (isInk(index + step)) neighbours += 1;
      if (neighbours >= 2) ink += 1;
    }
  return seen ? ink / seen : 0;
};

/** How much ink a page may have and still count as blank. */
export const LEVELS = [
  { value: "exact", label: "Only empty pages", most: 0 },
  { value: "specks", label: "Ignore specks", most: 0.00005 },
  { value: "number", label: "Ignore a page number too", most: 0.003 },
] as const;

export type Level = (typeof LEVELS)[number]["value"];

/** Lists the pages that count as blank at one level. */
export const blankPages = (
  shares: readonly (number | undefined)[],
  level: Level,
): number[] => {
  const { most } = LEVELS.find(({ value }) => value === level)!;
  return shares.flatMap((share, page) =>
    share !== undefined && share <= most ? [page] : [],
  );
};
