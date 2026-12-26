import type { Cue } from "./cues";

/** A spoken word with its times in seconds. Its text begins with a space where one belongs. */
export type Word = { text: string; start: number; end: number };

/** A stretch of sound, counted in frames. */
type Run = readonly [from: number, to: number];

/** Samples a second that the model was trained on. */
export const SPEECH_RATE = 16_000;
/** Samples in a frame: a fiftieth of a second. */
const FRAME = 320;
/** Frames in a second. */
const FRAMES = SPEECH_RATE / FRAME;
/** Longest piece the model is given, in frames. It hears 30 seconds at most. */
const LONGEST = 28 * FRAMES;
/** Where a cut may come at the earliest. */
const EARLIEST = 14 * FRAMES;
/** How far around a moment its loudness is compared, so that quiet speakers count as well. */
const NEAR = 5 * FRAMES;
/** Loudness below which nothing is listened to. */
const FAINTEST = 0.0003;
/** Frames of quiet that make a pause. */
const PAUSE = 12;

/** Measures how loud each frame is. */
export const measureFrames = (samples: Int16Array): Float32Array => {
  const levels = new Float32Array(Math.floor(samples.length / FRAME));
  for (let index = 0; index < levels.length; index += 1) {
    let sum = 0;
    for (let at = index * FRAME; at < (index + 1) * FRAME; at += 1)
      sum += samples[at] ** 2;
    levels[index] = Math.sqrt(sum / FRAME) / 32768;
  }
  return levels;
};

/** Gives for each frame the most extreme value nearby; `isBeyond` tells which of two values is more extreme. */
const nearby = (
  values: Float32Array,
  isBeyond: (one: number, other: number) => boolean,
): Float32Array => {
  const found = new Float32Array(values.length);
  // Candidates with the most extreme first, so that each frame is looked at only twice.
  const line: number[] = [];
  let head = 0;
  let added = 0;
  for (let index = 0; index < values.length; index += 1) {
    for (; added < Math.min(values.length, index + NEAR); added += 1) {
      while (
        line.length > head &&
        !isBeyond(values[line[line.length - 1]], values[added])
      )
        line.pop();
      line.push(added);
    }
    while (line[head] < index - NEAR) head += 1;
    found[index] = values[line[head]];
  }
  return found;
};

/**
 * Finds where there is sound between pauses. It has to stand out from the background, or reach a
 * share of the loudest sound nearby. The easier of the two counts, because a skipped sentence is
 * worse than a pause that is listened to.
 */
export const findRuns = (
  levels: Float32Array,
  /** Leaves out what only stands out from the background, such as a breath. */
  isClear = false,
): Run[] => {
  const calm = levels.map((_, index) => {
    const part = levels.subarray(Math.max(0, index - 5), index + 5);
    return part.reduce((sum, level) => sum + level, 0) / part.length;
  });
  const peaks = nearby(levels, (one, other) => one > other);
  const floors = nearby(calm, (one, other) => one < other);
  const runs: Run[] = [];
  let start = -1;
  let last = 0;
  /** Ends a stretch, unless it was only a click. */
  const close = () => {
    if (start >= 0 && last - start > 4) runs.push([start, last + 1]);
    start = -1;
  };
  for (let index = 0; index < levels.length; index += 1) {
    const share = peaks[index] * 0.06;
    const limit = isClear ? share : Math.min(share, floors[index] * 4);
    if (levels[index] > Math.max(limit, FAINTEST)) {
      if (start < 0) start = index;
      last = index;
    } else if (start >= 0 && index - last > PAUSE) close();
  }
  close();
  return runs;
};

/** Finds the quietest place to cut a stretch that is too long. */
const quietest = (levels: Float32Array, from: number): number => {
  let best = from + LONGEST;
  let least = Infinity;
  for (let index = from + EARLIEST; index < from + LONGEST; index += 1) {
    let sum = 0;
    for (let near = -10; near < 10; near += 1) sum += levels[index + near] ?? 0;
    if (sum <= least) {
      least = sum;
      best = index;
    }
  }
  return best;
};

/** Tells whether this is a word, and not a sign for music or a note such as [Music]. */
const isWord = (text: string): boolean =>
  /[\p{L}\p{N}]/u.test(text) && !/^\s*[[(♪].*[\])♪]\s*$/u.test(text);

/** Tells whether the model got stuck and repeats itself. */
export const isLooping = (text: string): boolean => {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const seen = new Map<string, number>();
  for (let index = 0; index + 3 <= words.length; index += 1) {
    const key = words.slice(index, index + 3).join(" ");
    const count = (seen.get(key) ?? 0) + 1;
    if (count >= 4) return true;
    seen.set(key, count);
  }
  return /(.{1,12}?)\1{7,}/u.test(text);
};

/** Listens to a short piece of sound. Times count from its start. */
export type Listen = (
  samples: Float32Array,
  /** Set for a second try, after the model repeated itself. */
  isStrict: boolean,
) => Promise<Word[]>;

/**
 * Has a long recording written down piece by piece. Cuts fall into pauses, nothing audible is left
 * out, and where the model stops early it is asked again from there.
 */
export const listenThrough = async (
  samples: Int16Array,
  listen: Listen,
  report?: (done: number, total: number) => void,
): Promise<{ words: Word[]; starts: number[] }> => {
  const levels = measureFrames(samples);
  const runs = findRuns(levels);
  const words: Word[] = [];
  let at = 0;
  let stalls = 0;
  for (;;) {
    const first = runs.findIndex(([, to]) => to > at + 2);
    if (first < 0) break;
    const from = Math.max(at, runs[first][0]);
    let to = runs[first][1];
    for (
      let next = first + 1;
      next < runs.length && runs[next][1] - from <= LONGEST;
      next += 1
    )
      to = runs[next][1];
    if (to - from > LONGEST) to = quietest(levels, from);
    // A little room on both sides keeps the first and last sounds whole.
    const begin = Math.max(0, from * FRAME - 2400);
    const piece = Float32Array.from(
      samples.subarray(begin, to * FRAME + 3200),
      (value) => value / 32768,
    );
    let heard = await listen(piece, false);
    if (isLooping(heard.map(({ text }) => text).join("")))
      heard = await listen(piece, true);
    const offset = begin / SPEECH_RATE;
    const added = heard
      // Words that come after the end of the piece are invented.
      .filter(
        ({ text, start }) => isWord(text) && start < piece.length / SPEECH_RATE,
      )
      .map(({ text, start, end }) => ({
        text,
        start: Math.max(start + offset, from / FRAMES),
        end: Math.min(Math.max(start, end) + offset, to / FRAMES),
      }))
      .filter(({ start, end }) => end >= start);
    words.push(...added);
    let next = to;
    const last = added.at(-1);
    if (last) {
      // A word can't last long. If it seems to, the model skipped what came after it.
      last.end = Math.min(last.end, last.start + 1.5);
      const reached = Math.floor(last.end * FRAMES);
      const hasMore = runs.some(
        ([a, b]) => Math.min(b, to) - Math.max(a, reached) > 40,
      );
      // Music and noise give a stray word now and then. Asking on and on would take forever.
      stalls = reached - from < 4 * FRAMES ? stalls + 1 : 0;
      if (hasMore && reached > from + FRAMES && stalls < 3) next = reached;
    }
    at = next;
    report?.(at, levels.length);
  }
  return {
    words,
    starts: findRuns(levels, true).map(([from]) => from / FRAMES),
  };
};

/** Letters in a line of a subtitle. */
const LINE = 42;
/** Longest subtitle in seconds. */
const LASTING = 6;
/** Shortest, so that it can be read. */
const BRIEF = 1;

/** Breaks a subtitle into two lines of similar length when it is too long for one. */
export const breakLines = (text: string): string => {
  if (text.length <= LINE) return text;
  const gaps = [...text.matchAll(/ /g)].map(({ index }) => index);
  if (!gaps.length) return text;
  const middle = text.length / 2;
  /** Rates a place; one after a comma is worth a few letters. */
  const rate = (gap: number) =>
    Math.abs(gap - middle) - (/[,;:.?!]/.test(text[gap - 1]) ? 8 : 0);
  const best = gaps.reduce((a, b) => (rate(b) < rate(a) ? b : a));
  return `${text.slice(0, best)}\n${text.slice(best + 1)}`;
};

/** Groups words into subtitles that can be read in time and end where a speaker pauses. */
export const toCues = (
  words: readonly Word[],
  /** Moments at which sound begins after a pause, for exact starts. */
  starts: readonly number[],
): Cue[] => {
  const groups: Word[][] = [];
  for (const word of words) {
    const group = groups.at(-1);
    const last = group?.at(-1);
    if (group && last) {
      const { length } = group
        .map(({ text }) => text)
        .join("")
        .trim();
      const isFull =
        length + word.text.length > LINE * 2 ||
        word.end - group[0].start > LASTING;
      const isEnd = /[.?!…]["”»)]?$/.test(last.text.trim());
      const isRest = /[,;:]$/.test(last.text.trim()) && length > LINE;
      if (!isFull && !isEnd && !isRest && word.start - last.end < 0.6) {
        group.push(word);
        continue;
      }
    }
    groups.push([word]);
  }
  const cues = groups.map((group, index) => {
    const before = groups[index - 1]?.at(-1)?.end ?? 0;
    const { start } = group[0];
    // The model is often a little late after a pause; the sound itself knows better.
    const exact = starts.findLast(
      (time) => time <= start + 0.3 && time > start - 1.6,
    );
    return {
      start:
        exact !== undefined && exact >= before - 0.05
          ? exact
          : Math.max(start, before),
      end: group[group.length - 1].end,
      text: breakLines(
        group
          .map(({ text }) => text)
          .join("")
          .replace(/\s+/g, " ")
          .trim(),
      ),
    };
  });
  return cues.map((cue, index) => {
    const limit = cues[index + 1]?.start ?? Infinity;
    const end = Math.max(cue.end + 0.3, cue.start + BRIEF);
    return { ...cue, end: Math.max(cue.start + 0.1, Math.min(end, limit)) };
  });
};
