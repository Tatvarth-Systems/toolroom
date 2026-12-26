import { readTags } from "../audio-converter/convert";
import { reverseSound } from "../reverse-audio/reverse";
import type { Sound } from "./blocks";
import { changeSpeed } from "./change-speed";
import { denoiseSound } from "./denoise";
import { keepRanges } from "./keep-ranges";
import { readSound } from "./read-sound";
import type { AudioSource, MadeMedia, Range, Report } from "./types";
import { writeSound, type SoundSettings } from "./write-sound";

/** What happens to a recording, as plain data. */
export type SoundEdit =
  | { kind: "speed"; factor: number; keepPitch: boolean }
  /** Higher or deeper by semitones, at the same speed. A range is for listening to a part first. */
  | { kind: "pitch"; semitones: number; range?: Range }
  /** Takes noise out, from 0 for nothing to 1 for all of it. */
  | { kind: "denoise"; amount: number; range?: Range }
  | { kind: "keep"; ranges: readonly Range[] }
  | { kind: "reverse"; range: Range; keepRest: boolean };

/** Changes the pitch and keeps the length: first like a faster tape, then stretched back. */
const changePitch = (sound: Sound, semitones: number): Sound => {
  const ratio = 2 ** (semitones / 12);
  return {
    ...changeSpeed(changeSpeed(sound, ratio, false), 1 / ratio, true),
    duration: sound.duration,
  };
};

/** Applies a change to a recording. */
const applyEdit = async (
  source: AudioSource,
  edit: SoundEdit,
): Promise<Sound> => {
  if (edit.kind === "reverse")
    return reverseSound(source, edit.range, edit.keepRest);
  if (edit.kind === "speed")
    return changeSpeed(await readSound(source), edit.factor, edit.keepPitch);
  if (edit.kind === "pitch")
    return changePitch(await readSound(source, edit.range), edit.semitones);
  if (edit.kind === "denoise")
    return denoiseSound(await readSound(source, edit.range), edit.amount);
  return keepRanges(await readSound(source), edit.ranges);
};

/** Changes a recording and writes it into a new file. Title and artist stay. */
export const editSound = async (
  {
    source,
    stem,
    settings,
    edit,
  }: {
    source: AudioSource;
    stem: string;
    settings: SoundSettings;
    edit: SoundEdit;
  },
  report: Report,
): Promise<MadeMedia> =>
  writeSound(await applyEdit(source, edit), settings, {
    stem,
    tags: await readTags(source.file),
    report,
  });
