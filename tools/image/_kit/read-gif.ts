import { decompressFrame, parseGIF, type ParsedGif } from "gifuct-js";

import { Problem } from "./problems";
import type { Rect, Size } from "./size-plan";

type RawFrame = Parameters<typeof decompressFrame>[0];

/** A frame as it is stored: often only the part that changed. */
export type GifPart = {
  area: Rect;
  pixels: Uint8ClampedArray;
  /** Milliseconds, as browsers show it. */
  delay: number;
  /** What happens to it afterwards: 2 clears its area, 3 brings back what was there before. */
  after: number;
};

export type Gif = {
  size: Size;
  count: number;
  /** How often it plays; 0 means forever. */
  plays: number;
  /** Unpacks one frame. */
  read: (index: number) => GifPart;
};

/** Reads how often a GIF plays. Without a note about it, that is once. */
const readPlays = (gif: ParsedGif): number => {
  for (const frame of gif.frames)
    if ("application" in frame && frame.application.id.startsWith("NETSCAPE")) {
      const [kind, low = 0, high = 0] = frame.application.blocks;
      const again = low + high * 256;
      return kind === 1 && again ? again + 1 : 0;
    }
  return 1;
};

/** Runs a step of the reader, which stumbles in many ways over a file that is damaged or cut off. */
const guard = <T>(read: () => T): T => {
  try {
    return read();
  } catch {
    throw new Problem(
      "This GIF couldn't be read. It may be damaged or incomplete.",
    );
  }
};

/** Reads the structure of a GIF; frames are unpacked one by one, since all of them together may not fit into memory. */
export const readGif = (bytes: ArrayBuffer): Gif => {
  const gif = guard(() => parseGIF(bytes));
  const frames = gif.frames.filter(
    (frame): frame is RawFrame => "image" in frame && Boolean(frame.image),
  );
  const { width, height } = gif.lsd;
  if (!frames.length || !width || !height)
    throw new Problem("There are no pictures in this GIF.");
  return {
    size: { width, height },
    count: frames.length,
    plays: readPlays(gif),
    read: (index) => {
      const { dims, patch, delay, disposalType } = guard(() =>
        decompressFrame(frames[index], gif.gct, true),
      );
      return {
        area: {
          x: dims.left,
          y: dims.top,
          width: dims.width,
          height: dims.height,
        },
        pixels: patch,
        // Browsers show faster ones for a tenth of a second.
        delay: delay && delay >= 20 ? delay : 100,
        after: disposalType ?? 0,
      };
    },
  };
};
