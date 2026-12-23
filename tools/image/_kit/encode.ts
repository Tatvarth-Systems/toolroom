import type { Bytes } from "@/tools/developer/_kit/bytes";
import { setDpi } from "@/tools/pdf/_kit/picture-dpi";

import type { SaveFormat } from "./formats";
import { writeIndexedPng } from "./indexed-png";
import { toIndexed } from "./palette";

/** Keeps a codec once it is loaded. */
const once = <T>(load: () => Promise<T>): (() => Promise<T>) => {
  let loaded: Promise<T> | undefined;
  return () => (loaded ??= load());
};

// The codecs are imported one by one. The entry points of the packages would also pull in
// versions with several threads, which need headers that this site doesn't send.
const loadJpeg = once(async () => {
  const [codec, { defaultOptions }] = await Promise.all([
    import("@jsquash/jpeg/codec/enc/mozjpeg_enc.js"),
    import("@jsquash/jpeg/meta.js"),
  ]);
  return {
    module: await codec.default({ noInitialRun: true }),
    defaultOptions,
  };
});
const loadWebp = once(async () => {
  const [codec, { defaultOptions }] = await Promise.all([
    import("@jsquash/webp/codec/enc/webp_enc.js"),
    import("@jsquash/webp/meta.js"),
  ]);
  return {
    module: await codec.default({ noInitialRun: true }),
    defaultOptions,
  };
});
const loadAvif = once(async () => {
  const [codec, { defaultOptions }] = await Promise.all([
    import("@jsquash/avif/codec/enc/avif_enc.js"),
    import("@jsquash/avif/meta.js"),
  ]);
  return {
    module: await codec.default({ noInitialRun: true }),
    defaultOptions,
  };
});
const loadPng = once(async () => {
  const codec = await import("@jsquash/oxipng/codec/pkg/squoosh_oxipng.js");
  await codec.default();
  return codec;
});

/** Copies a result out of the memory of a codec. */
const copyOut = (result: Uint8Array | null): Bytes => {
  if (!result?.length) throw new RangeError("The codec gave nothing.");
  return new Uint8Array(result);
};

/** Turns a quality below 100 into a number of colors for a PNG. */
export const colorsFor = (quality: number): number =>
  quality >= 80
    ? 256
    : Math.min(256, Math.max(4, Math.round(256 * (quality / 80) ** 2)));

/** Brings the slider to the scale of AVIF, on which 50 looks about as good as a JPG at 75. */
export const avifQuality = (quality: number): number =>
  Math.round(
    quality <= 90 ? quality * 0.68 : 61.2 + ((quality - 90) / 10) * 38.8,
  );

/** Pixels above which PNG files get a lighter packing, because the best one takes very long. */
const LARGE = 4_000_000;

/**
 * Writes pixels as a file. Quality goes from 1 to 100. A PNG has no quality, so below 100
 * it is reduced to a list of colors, and at 100 every pixel stays as it is.
 */
export const encodePicture = async (
  image: ImageData,
  format: SaveFormat,
  quality: number,
  dpi?: number,
): Promise<Bytes> => {
  const { data, width, height } = image;
  if (format === "png") {
    const { optimise, optimise_raw } = await loadPng();
    const level = width * height > LARGE ? 1 : 2;
    const packed = copyOut(
      quality < 100
        ? optimise(
            await writeIndexedPng(toIndexed(image, colorsFor(quality))),
            level,
            false,
            false,
          )
        : optimise_raw(data, width, height, level, false, true),
    );
    return dpi ? setDpi(packed, dpi) : packed;
  }
  if (format === "jpg") {
    const { module, defaultOptions } = await loadJpeg();
    const written = copyOut(
      module.encode(data, width, height, { ...defaultOptions, quality }),
    );
    return dpi ? setDpi(written, dpi) : written;
  }
  if (format === "webp") {
    const { module, defaultOptions } = await loadWebp();
    return copyOut(
      module.encode(data, width, height, {
        ...defaultOptions,
        quality,
        lossless: quality === 100 ? 1 : 0,
      }),
    );
  }
  const { module, defaultOptions } = await loadAvif();
  return copyOut(
    module.encode(new Uint8Array(data.buffer), width, height, {
      ...defaultOptions,
      quality: avifQuality(quality),
      speed: 8,
    }),
  );
};
