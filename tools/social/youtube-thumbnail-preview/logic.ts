import type { SourceFormat } from "@/tools/image/_kit/formats";
import type { Size } from "@/tools/image/_kit/size-plan";

import { fitTo } from "../_kit/image-sizes";
import { textLimit } from "../_kit/platforms";

export type Note = { level: "good" | "advice" | "problem"; text: string };

const SHAPE: Size = { width: 1280, height: 720 };
/** YouTube's smallest width and largest file. https://support.google.com/youtube/answer/72431 */
const LEAST_WIDTH = 640;
const MOST_BYTES = 50_000_000;

/** Compares a thumbnail with what YouTube asks for. */
export const checkThumbnail = (
  picture: Size & { format: SourceFormat; bytes: number },
): Note[] => {
  const { width, height, format, bytes } = picture;
  const { cut } = fitTo(picture, SHAPE);
  const notes: Note[] = [
    width < LEAST_WIDTH
      ? {
          level: "problem",
          text: `${width} × ${height} pixels are too few. YouTube asks for a width of at least ${LEAST_WIDTH}.`,
        }
      : width < SHAPE.width
        ? {
            level: "advice",
            text: `${width} × ${height} pixels are allowed, but look soft on large screens. YouTube recommends 3840 × 2160.`,
          }
        : { level: "good", text: `${width} × ${height} pixels are enough.` },
  ];
  if (cut)
    notes.push({
      level: "advice",
      text: "The shape isn't 16:9. The previews show the middle of it, while YouTube may add bars instead.",
    });
  if (bytes > MOST_BYTES)
    notes.push({
      level: "problem",
      text: "The file is larger than 50 MB, the most that YouTube takes for a video.",
    });
  if (format !== "JPEG" && format !== "PNG")
    notes.push({
      level: "advice",
      text: "YouTube names JPG and PNG as formats. Convert this picture first to be sure.",
    });
  return notes;
};

/** Tells how many letters a title is over YouTube's limit, or 0. */
export const titleOver = (title: string): number =>
  Math.max(0, title.length - textLimit("youtube-title").limit);
