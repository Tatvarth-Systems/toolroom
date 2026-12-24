import type { QualityLevel } from "mediabunny";

import { convertVideo } from "../_kit/convert-video";
import type { MadeMedia, Range, Report } from "../_kit/types";
import type { VideoKind } from "../_kit/video-formats";
import { namePart } from "./logic";

/** Cuts a video into several files. */
export const splitVideo = async (
  {
    file,
    kind,
    stem,
    quality,
    exact,
    parts,
  }: {
    file: File;
    kind: VideoKind;
    stem: string;
    quality: QualityLevel;
    /** Writes the picture anew, to cut anywhere. */
    exact: boolean;
    parts: readonly Range[];
  },
  report: Report,
): Promise<{ parts: MadeMedia[] }> => {
  const total = parts.at(-1)!.end;
  const made: MadeMedia[] = [];
  for (const [index, trim] of parts.entries())
    made.push(
      await convertVideo(
        {
          file,
          kind,
          stem: namePart(stem, index, parts.length),
          quality,
          always: exact,
          asIs: !exact,
          trim,
        },
        (done, all) =>
          report(trim.start + (done / all) * (trim.end - trim.start), total),
      ),
    );
  return { parts: made };
};
