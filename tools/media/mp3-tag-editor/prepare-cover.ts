import { Problem } from "@/tools/files/_kit/problems";

import type { Cover } from "./tag";

/** Longest side of a cover in pixels. Larger ones slow down car radios and small players. */
const LONGEST = 1000;

/** Pictures up to this size in bytes are taken as they are. */
const SMALL = 500 * 1024;

/** Tells JPEG and PNG by their first bytes; players know no other formats for sure. */
const typeOf = (data: Uint8Array): string | undefined =>
  data[0] === 0xff && data[1] === 0xd8
    ? "image/jpeg"
    : data[0] === 0x89 && data[1] === 0x50
      ? "image/png"
      : undefined;

/** Turns any picture into a cover that players can show. */
export const prepareCover = async (file: File): Promise<Cover> => {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Problem(
      "This picture couldn't be opened. Choose a JPG, PNG or WebP.",
    );
  });
  const { width, height } = picture;
  try {
    if (file.size <= SMALL && Math.max(width, height) <= LONGEST * 1.5) {
      const data = new Uint8Array(await file.arrayBuffer());
      const mime = typeOf(data);
      if (mime) return { mime, data };
    }
    const scale = Math.min(1, LONGEST / Math.max(width, height));
    const canvas = new OffscreenCanvas(
      Math.max(1, Math.round(width * scale)),
      Math.max(1, Math.round(height * scale)),
    );
    const context = canvas.getContext("2d")!;
    // JPEG has no transparency, and black would look like a mistake.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const made = await canvas.convertToBlob({
      type: "image/jpeg",
      quality: 0.9,
    });
    return {
      mime: "image/jpeg",
      data: new Uint8Array(await made.arrayBuffer()),
    };
  } finally {
    picture.close();
  }
};
