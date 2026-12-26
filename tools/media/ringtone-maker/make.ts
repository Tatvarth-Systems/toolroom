import { fadeGain, shapeLoudness } from "../_kit/blocks";
import { levelSound } from "../_kit/level-sound";
import { readSound } from "../_kit/read-sound";
import type { AudioSource, MadeMedia, Range, Report } from "../_kit/types";
import { writeSound } from "../_kit/write-sound";
import { IPHONE_SAFE } from "./logic";

/** Loudness of a ringtone in LUFS: well above music, since it has to be heard from a pocket. */
const LOUD = -11;

const KBPS = 192;

/** Cuts a part out of a song and saves it the way a phone wants it. */
export const makeRingtone = async (
  {
    source,
    stem,
    kind,
    range: marked,
    fadeIn,
    fadeOut,
    loud,
  }: {
    source: AudioSource;
    stem: string;
    /** M4R is the same as M4A under another name. */
    kind: "m4r" | "m4a" | "mp3";
    range: Range;
    fadeIn: number;
    fadeOut: number;
    loud: boolean;
  },
  report: Report,
): Promise<MadeMedia> => {
  const range = {
    start: marked.start,
    end:
      kind === "mp3"
        ? marked.end
        : Math.min(marked.end, marked.start + IPHONE_SAFE),
  };
  const sound = loud
    ? await levelSound(source, { by: "target", loudness: LOUD }, range)
    : await readSound(source, range);
  const blocks = shapeLoudness(sound, (time) =>
    fadeGain(time, sound.duration, fadeIn, fadeOut),
  );
  const made = await writeSound(
    { ...sound, blocks },
    { kind: kind === "mp3" ? "mp3" : "m4a", kbps: KBPS, bits: 16 },
    { stem: `${stem}-ringtone`, tags: { title: stem }, report },
  );
  return { ...made, name: `${stem}-ringtone.${kind}` };
};
