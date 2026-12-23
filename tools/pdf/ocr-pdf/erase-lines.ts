/** Brightness of every pixel of a page, row by row, from 0 (black) to 255. */
export type Gray = { width: number; height: number; data: Uint8Array };

/** Gaps in a line that are bridged, in pixels. Scanners leave some. */
const GAP = 3;

/** Thickest line that counts as a ruled one, in inches. */
const THICK = 0.035;

/** Shortest lines that are erased, in inches. Letters are shorter, and so is the bar on top of a Hindi word. */
const SHORTEST = { across: 2, down: 0.4 };

/** Finds up to which brightness a pixel counts as ink, so that light grey lines are ink and the grain of the paper isn't. */
export const findThreshold = ({ data }: Gray): number => {
  const counts = new Float64Array(256);
  for (let at = 0; at < data.length; at += 7) counts[data[at]] += 1;
  let [all, total] = [0, 0];
  counts.forEach((count, value) => {
    all += count;
    total += count * value;
  });
  let [dark, sum, best, found] = [0, 0, 0, 128];
  for (let value = 0; value < 255; value += 1) {
    dark += counts[value];
    sum += counts[value] * value;
    const light = all - dark;
    if (!dark || !light) continue;
    const spread = dark * light * (sum / dark - (total - sum) / light) ** 2;
    // The middle between ink and paper by Otsu's method, then a third of the way from there to the paper.
    if (spread > best)
      [best, found] = [spread, (2 * value + (total - sum) / light) / 3];
  }
  return found;
};

/**
 * Wipes long thin lines off a page, such as the frame of a table or an underline. Text recognition
 * takes them for letters, or loses the words that stand between them. Also says whether they make a table.
 */
export const eraseLines = (
  page: Gray,
  dpi: number,
): { page: Gray; hasTable: boolean } => {
  const { width, height, data } = page;
  const limit = findThreshold(page);
  const thick = Math.max(3, Math.round(dpi * THICK));
  const out = data.slice();
  // Ink as ones, with an empty edge around the page that saves asking for its borders again and again.
  const row = width + 2;
  const ink = new Uint8Array(row * (height + 2));
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1)
      if (data[y * width + x] <= limit) ink[(y + 1) * row + x + 1] = 1;

  /** Erases lines in one direction. `step` leads along a line and `side` across it, both in the list of ink. */
  const sweep = (
    lanes: number,
    length: number,
    side: number,
    step: number,
    shortest: number,
  ): number => {
    let erased = 0;
    /** Counts the ink next to a point in one direction, up to a little more than a line may be thick. */
    const reach = (at: number, way: number): number => {
      let count = 0;
      while (count < thick && ink[at + way * (count + 1)]) count += 1;
      return count;
    };

    const path = new Int32Array(length + GAP + 1);
    /** Follows ink from its first pixel, also when it slowly drifts to a side, and counts how far it goes. */
    const follow = (start: number, most: number): number => {
      let [at, last] = [start, 0];
      for (let place = 0; place < most && place - last <= GAP; place += 1) {
        if (!ink[at]) {
          if (ink[at - side]) at -= side;
          else if (ink[at + side]) at += side;
        }
        path[place] = at;
        if (ink[at]) last = place;
        at += step;
      }
      return last + 1;
    };

    for (let lane = 1; lane <= lanes; lane += 1)
      for (let place = 1; place <= length - shortest; place += 1) {
        const start = lane * side + place * step;
        if (!ink[start]) continue;
        const before = start - step;
        // Only the start of a line is followed, or every pixel of it would be.
        if (ink[before] || ink[before - side] || ink[before + side]) continue;
        const count = follow(start, length - place + 1);
        if (count < shortest) continue;
        let thin = 0;
        for (let along = 0; along < count; along += 1) {
          const at = path[along];
          if (ink[at] && reach(at, -side) + reach(at, side) < thick) thin += 1;
        }
        // A stroke of a large letter or a black area is thick, and the grain of the paper is full of gaps.
        if (thin < count * 0.7) continue;
        erased += 1;
        for (let along = 0; along < count; along += 1) {
          const at = path[along];
          const [back, on] = [reach(at, -side), reach(at, side)];
          // Where a letter touches the line, it is left alone.
          if (back + on >= thick) continue;
          // Two pixels more on each side take the soft edge away too.
          for (let across = -back - 2; across <= on + 2; across += 1) {
            const spot = at + across * side;
            const [x, y] = [(spot % row) - 1, Math.floor(spot / row) - 1];
            if (x >= 0 && x < width && y >= 0 && y < height)
              out[y * width + x] = 255;
          }
        }
      }
    return erased;
  };

  const across = sweep(height, width, row, 1, SHORTEST.across * dpi);
  const down = sweep(width, height, 1, row, SHORTEST.down * dpi);
  return {
    page: { width, height, data: out },
    hasTable: across > 1 && down > 1,
  };
};

/** Packs the pixels as a PGM file, which needs no compressing and is read at once. */
export const toPgm = ({ width, height, data }: Gray): Uint8Array => {
  const head = new TextEncoder().encode(`P5\n${width} ${height}\n255\n`);
  const file = new Uint8Array(head.length + data.length);
  file.set(head);
  file.set(data, head.length);
  return file;
};
