import { formatBytes } from "@/tools/data/_table/format";

import { writeTime } from "./clock";
import { codecName } from "./codec-names";
import type { MediaInfo } from "./types";
import { containerName } from "./video-formats";

/** Describes a file in one line, such as "MP4 · 0:12 · 1280 × 720 · H.264, AAC · 3.2 MB". */
export const describeMedia = (
  { kind, duration, video, audio }: MediaInfo,
  size: number,
): string =>
  [
    containerName(kind),
    writeTime(duration),
    video && `${video.width} × ${video.height}`,
    [video, audio]
      .filter((part) => part?.codec)
      .map((part) => codecName(part!.codec))
      .join(", "),
    video && !audio && "no sound",
    formatBytes(size),
  ]
    .filter(Boolean)
    .join(" · ");

/** Takes the ending off a file name. */
export const stemOf = (name: string): string =>
  name.replace(/\.[^.]{1,5}$/, "") || "media";
