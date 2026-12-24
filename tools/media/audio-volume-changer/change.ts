import { levelSound, type LevelPlan } from "../_kit/level-sound";
import type { AudioSource, MadeMedia, Report } from "../_kit/types";
import { writeSound, type SoundSettings } from "../_kit/write-sound";
import { readTags } from "../audio-converter/convert";

/** Writes a file anew with another loudness. */
export const changeVolume = async (
  {
    source,
    stem,
    settings,
    plan,
  }: {
    source: AudioSource;
    stem: string;
    settings: SoundSettings;
    plan: LevelPlan;
  },
  report: Report,
): Promise<MadeMedia> =>
  writeSound(await levelSound(source, plan), settings, {
    stem,
    tags: await readTags(source.file),
    report,
  });
