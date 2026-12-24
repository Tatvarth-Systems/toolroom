import { convertVideo } from "../_kit/convert-video";
import { Problem } from "../_kit/problems";
import type { MadeMedia, Report } from "../_kit/types";
import type { Plan } from "./plan";

/** How often a file may be made again when it came out too large. */
const TRIES = 4;

/** Writes a video with less data. With a limit, it is made again with a lower rate until it fits. */
export const compressVideo = async (
  {
    file,
    stem,
    plan,
    limit,
    handle,
  }: {
    file: File;
    stem: string;
    plan: Plan;
    /** Most bytes. */
    limit?: number;
    handle?: FileSystemFileHandle;
  },
  report: Report,
): Promise<MadeMedia> => {
  let { picture } = plan.rates;
  for (let turn = 0; turn < TRIES; turn += 1) {
    const made = await convertVideo(
      {
        file,
        stem,
        handle,
        kind: "mp4",
        quality: "medium",
        always: true,
        size: plan.size,
        mostFrames: plan.mostFrames,
        rates: { ...plan.rates, picture },
      },
      // The bar starts again with each try, since nobody knows how many it takes.
      report,
    );
    if (!limit || made.size <= limit) {
      if (made.size >= file.size)
        made.notes.push(
          "The new file isn't smaller, because the original is packed tightly already. Keep the original, or choose a stronger setting.",
        );
      return made;
    }
    // The sound keeps its share, so the picture has to give all of it.
    const sound = (plan.rates.sound * made.duration) / 8;
    const share = (limit * 0.97 - sound) / Math.max(1, made.size - sound);
    picture = Math.round(picture * Math.min(0.92, Math.max(0.1, share)));
  }
  throw new Problem(
    "The video couldn't be made that small. Cut it first, or allow a larger file.",
  );
};
