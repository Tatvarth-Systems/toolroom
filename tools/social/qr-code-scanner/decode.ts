import jsQR from "jsqr";

/** Longest sides to try, in pixels. Most codes read at the first; large photos may need the others. */
const SIDES = [1200, 2400, 600];

/** Looks for a QR code in raw pixels and returns its text. */
export const readPixels = (
  { data, width, height }: Pick<ImageData, "data" | "width" | "height">,
  /** Also looks for light codes on a dark ground, which takes twice as long. */
  reversed = true,
): string | undefined => {
  const code = jsQR(data, width, height, {
    inversionAttempts: reversed ? "attemptBoth" : "dontInvert",
  });
  if (!code) return undefined;
  // The library gives no text for bytes that aren't UTF-8, as some old generators write.
  return (
    code.data ||
    new TextDecoder("windows-1252").decode(Uint8Array.from(code.binaryData)) ||
    undefined
  );
};

/** Draws a picture or a video frame at a chosen size and looks for a code in it. */
export const readFrame = (
  source: CanvasImageSource,
  width: number,
  height: number,
  side: number,
  reversed?: boolean,
): string | undefined => {
  const scale = Math.min(1, side / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return undefined;
  // Logos are often saved without a background, which would otherwise count as black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return readPixels(
    context.getImageData(0, 0, canvas.width, canvas.height),
    reversed,
  );
};

/** Opens an image file and looks for a code at a few sizes. Fails when the file isn't an image. */
export const readImage = async (file: Blob): Promise<string | undefined> => {
  const picture = await createImageBitmap(file);
  try {
    const longest = Math.max(picture.width, picture.height);
    for (const side of SIDES) {
      // A small picture looks the same at every larger size.
      if (side > 1200 && longest <= 1200) continue;
      const text = readFrame(picture, picture.width, picture.height, side);
      if (text) return text;
    }
    return undefined;
  } finally {
    picture.close();
  }
};
