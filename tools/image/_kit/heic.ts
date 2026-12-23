import { latin1 } from "@/tools/security/_kit/image-parts";

import { once } from "./once";
import { Problem } from "./problems";
import { isDisplayP3, type RawPixels } from "./raw-pixels";

type Drawing = { data: Uint8ClampedArray; width: number; height: number };

/** The parts of libheif that are used here. */
type HeifImage = {
  get_width: () => number;
  get_height: () => number;
  is_primary?: () => boolean;
  display: (into: Drawing, done: (drawn: Drawing | null) => void) => void;
  free: () => void;
};
type Heif = {
  HeifDecoder: new () => { decode: (file: Uint8Array) => HeifImage[] };
};

/** The reader stays a file of its own, exactly as its authors published it, which its license (LGPL) asks for. */
const READER = "/heic/libheif-bundle.mjs";

const loadReader = once(async () => {
  const { default: start } = (await import(
    /* turbopackIgnore: true */ READER
  )) as { default: () => Heif };
  return start();
});

/** Tells whether a HEIC says that its colors are those of Display P3, as photos of iPhones do. */
export const hasWideColors = (bytes: Uint8Array): boolean => {
  // The colors are described in front of the picture data.
  const start = bytes.subarray(0, 200_000);
  const text = latin1(start);
  for (
    let at = text.indexOf("colr");
    at >= 0;
    at = text.indexOf("colr", at + 4)
  ) {
    const kind = text.slice(at + 4, at + 8);
    if (kind === "nclx" && start[at + 8] * 256 + start[at + 9] === 12)
      return true;
    if (kind === "prof" && isDisplayP3(start.subarray(at + 8, at + 4096)))
      return true;
  }
  return false;
};

/** Tells whether the end of a file is missing, by the sizes that its boxes state. */
export const isCutOff = (bytes: Uint8Array): boolean => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  let at = 0;
  while (at + 8 <= bytes.length) {
    const size = view.getUint32(at);
    // 0 means that the box goes on to the end, and 1 that a longer number follows.
    if (size === 0) return false;
    if (size === 1 && at + 16 > bytes.length) return true;
    const length = size === 1 ? Number(view.getBigUint64(at + 8)) : size;
    if (length < 8) return false;
    at += length;
  }
  return at > bytes.length;
};

/** Unpacks the main picture of a HEIC file, turned the right way up. */
export const readHeic = async (file: Blob): Promise<RawPixels> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  // The reader would fill the missing part with green.
  if (isCutOff(bytes))
    throw new Problem(
      "The end of this HEIC file is missing. Copy it from the phone again.",
    );
  const heif = await loadReader().catch(() => {
    throw new Problem(
      "The reader for HEIC photos couldn't be loaded. Check your connection and add the photo again.",
    );
  });
  const images = new heif.HeifDecoder().decode(bytes);
  try {
    const image = images.find((one) => one.is_primary?.()) ?? images[0];
    if (!image)
      throw new Problem(
        "This HEIC file couldn't be opened. It may be damaged or incomplete.",
      );
    const [width, height] = [image.get_width(), image.get_height()];
    const data = new Uint8Array(width * height * 4);
    const drawn = await new Promise<Drawing | null>((resolve) =>
      image.display(
        { data: new Uint8ClampedArray(data.buffer), width, height },
        resolve,
      ),
    );
    if (!drawn)
      throw new Problem(
        "This HEIC file couldn't be unpacked. It may be damaged, or be of a rare kind.",
      );
    return { data, width, height, isWide: hasWideColors(bytes) };
  } finally {
    images.forEach((image) => image.free());
  }
};
