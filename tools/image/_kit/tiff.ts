import type { IFD } from "utif2";

import type { Bytes } from "@/tools/developer/_kit/bytes";

import { once } from "./once";
import { Problem } from "./problems";
import { isDisplayP3, turnUpright, type RawPixels } from "./raw-pixels";

const loadReader = once(async () => {
  const library = await import("utif2");
  // Bundlers differ in where they put the contents of an older module.
  return library.default ?? library;
});

/** Reads the first number of a tag. */
const tag = (page: IFD, id: number, otherwise: number): number => {
  const value = page[`t${id}`];
  return Array.isArray(value) && typeof value[0] === "number"
    ? value[0]
    : otherwise;
};

/** Mixes the four printing inks into screen colors, without a profile. */
const mixInks = ({ data, width, height }: IFD, inks: number): Bytes => {
  const pixels = new Uint8Array(width * height * 4);
  for (let i = 0, at = 0; i < pixels.length; i += 4, at += inks) {
    const light = 255 - data[at + 3];
    for (let c = 0; c < 3; c += 1)
      pixels[i + c] = Math.round(((255 - data[at + c]) * light) / 255);
    pixels[i + 3] = 255;
  }
  return pixels;
};

/** Unpacks one page of a TIFF file, counted from 0, and tells how many there are. */
export const readTiff = async (
  buffer: ArrayBuffer,
  page = 0,
): Promise<RawPixels & { pages: number }> => {
  const { decode, decodeImage, toRGBA8 } = await loadReader();
  // Files can hold small previews and masks beside the pages.
  const pages = decode(buffer).filter(
    (one) => tag(one, 256, 0) > 0 && !(tag(one, 254, 0) & 5),
  );
  const chosen = pages[page];
  if (!chosen) throw new Problem("This TIFF file has no picture in it.");
  const colors = tag(chosen, 277, 1);
  const bits = tag(chosen, 258, 1);
  const kind = tag(chosen, 262, 1);
  if (tag(chosen, 284, 1) === 2 && colors > 1)
    throw new Problem(
      "This TIFF file stores its colors in separate layers, which can't be read here. Save it again with interleaved colors.",
    );
  if (kind === 5 && (bits !== 8 || colors < 4))
    throw new Problem(
      "This TIFF file uses printing colors in a rare form that can't be read here. Save it as RGB first.",
    );
  if (kind >= 8 && kind <= 10)
    throw new Problem(
      "This TIFF file uses Lab colors, which can't be read here. Save it as RGB first.",
    );
  if (kind === 5 && [6, 7].includes(tag(chosen, 259, 1)))
    throw new Problem(
      "This TIFF file holds printing colors packed as JPEG, which can't be read here. Save it as RGB first, or with LZW.",
    );
  decodeImage(buffer, chosen);
  const profile = chosen.t34675;
  const { width, height } = chosen;
  const pixels =
    kind === 5
      ? mixInks(chosen, colors)
      : new Uint8Array(toRGBA8(chosen).buffer as ArrayBuffer);
  return {
    ...turnUpright(
      {
        data: pixels,
        width,
        height,
        isWide:
          kind !== 5 &&
          Array.isArray(profile) &&
          isDisplayP3(Uint8Array.from(profile as number[])),
      },
      tag(chosen, 274, 1),
    ),
    pages: pages.length,
  };
};
