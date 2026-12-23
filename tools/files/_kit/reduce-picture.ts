import { makeCanvas, shrinkInSteps } from "@/tools/image/_kit/canvas";
import { encodePicture } from "@/tools/image/_kit/encode";
import { decodePicture, formatOf, isAnimated } from "@/tools/image/_kit/open";
import { readJpegHeader } from "@/tools/pdf/_kit/jpeg";
import { readOrientation, splitImage } from "@/tools/security/_kit/image-parts";

import type { Crop } from "./office-pictures";

/** What should become of a picture. */
export type Reduction = {
  /** Gives the share of its width and height that is enough, from the size of the picture. */
  scaleFor: (width: number, height: number) => number;
  /** Quality from 1 to 100. */
  quality: number;
  /** Edges to cut off for good. */
  crop?: Crop;
};
export type Reduced = { data: Blob; ending: "jpg" | "png" };

/** Share of its size that a picture has to lose before changing it is worth it. */
const WORTH = 0.9;
/** A JPG has to be this much smaller than a PNG before a drawing is saved as a photo. */
const PHOTO = 0.6;

/** Writes a small EXIF part that says how the picture is turned, since programs differ in what they make of it. */
const withOrientation = (
  jpeg: Uint8Array<ArrayBuffer>,
  orientation: number,
): BlobPart[] => {
  if (orientation < 2) return [jpeg];
  const part = [
    ...[0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0],
    ...[0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1],
    ...[0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0],
  ];
  return [jpeg.subarray(0, 2), Uint8Array.from(part), jpeg.subarray(2)];
};

/** Takes the EXIF parts off a JPEG and leaves everything else, such as its color profile. */
export const withoutExif = (
  bytes: Uint8Array<ArrayBuffer>,
): { exif?: Uint8Array; plain: Uint8Array<ArrayBuffer>[] } => {
  const found = splitImage(bytes).parts.filter(({ kind }) => kind === "exif");
  const plain: Uint8Array<ArrayBuffer>[] = [];
  let at = 0;
  for (const { start, end } of found) {
    plain.push(bytes.subarray(at, start));
    at = end;
  }
  plain.push(bytes.subarray(at));
  return { exif: found[0]?.body, plain };
};

/** Opens a picture without turning it, and says how it is turned. */
const open = async (file: Blob, bytes: Uint8Array<ArrayBuffer>) => {
  const format = formatOf(bytes);
  if (!["JPEG", "PNG", "BMP", "TIFF"].includes(format)) return undefined;
  if (isAnimated(bytes, format)) return undefined;
  if (format !== "JPEG")
    return {
      format,
      orientation: 1,
      bitmap: (await decodePicture(file)).bitmap,
    };
  const header = readJpegHeader(bytes);
  // Colors made for print would shift.
  if (!header || header.components === 4) return undefined;
  const { exif, plain } = withoutExif(bytes);
  // Browsers turn a picture by its EXIF data even when asked not to, so it is opened without.
  const bitmap = await createImageBitmap(
    new Blob(plain, { type: "image/jpeg" }),
  );
  if (bitmap.width !== header.width || bitmap.height !== header.height)
    return undefined;
  return {
    format,
    bitmap,
    orientation: exif ? readOrientation(exif) : 1,
  };
};

/** Makes a picture smaller, or gives nothing when that isn't possible or not worth it. */
export const reducePicture = async (
  file: Blob,
  { scaleFor, quality, crop }: Reduction,
): Promise<Reduced | undefined> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const opened = await open(file, bytes).catch(() => undefined);
  if (!opened) return undefined;
  const { bitmap, format, orientation } = opened;
  const scale = Math.min(1, scaleFor(bitmap.width, bitmap.height));
  const cut = crop ?? { left: 0, top: 0, right: 0, bottom: 0 };
  const size = {
    width: Math.max(
      1,
      Math.round(bitmap.width * (1 - cut.left - cut.right) * scale),
    ),
    height: Math.max(
      1,
      Math.round(bitmap.height * (1 - cut.top - cut.bottom) * scale),
    ),
  };
  const source = shrinkInSteps(bitmap, scale);
  const { context } = makeCanvas(size);
  context.drawImage(
    source,
    source.width * cut.left,
    source.height * cut.top,
    source.width * (1 - cut.left - cut.right),
    source.height * (1 - cut.top - cut.bottom),
    0,
    0,
    size.width,
    size.height,
  );
  bitmap.close();
  const image = context.getImageData(0, 0, size.width, size.height);
  let solid = true;
  for (let at = 3; at < image.data.length && solid; at += 4)
    solid = image.data[at] === 255;

  const png =
    format === "JPEG" ? undefined : await encodePicture(image, "png", 100);
  const jpg = solid ? await encodePicture(image, "jpg", quality) : undefined;
  const asPhoto = jpg && (!png || jpg.length < png.length * PHOTO);
  const made = asPhoto ? jpg : png;
  if (!made) return undefined;
  if (!crop && made.length > file.size * WORTH) return undefined;
  const ending = asPhoto ? "jpg" : "png";
  return {
    ending,
    data: new Blob(asPhoto ? withOrientation(made, orientation) : [made], {
      type: asPhoto ? "image/jpeg" : "image/png",
    }),
  };
};
