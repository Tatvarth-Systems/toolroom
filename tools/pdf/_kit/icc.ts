import { concatBytes, type Bytes } from "@/tools/developer/_kit/bytes";

const LABEL = "ICC_PROFILE\0";

/** Most profile bytes that fit into one part of a JPEG, whose length has to stay below 65,536. */
const MOST = 65_519;

/** Whether a JPEG already says what its colors mean. */
export const hasIcc = (jpeg: Uint8Array): boolean => {
  const head = new TextDecoder("latin1").decode(jpeg.subarray(0, 100_000));
  return head.includes(LABEL);
};

/** Puts a color profile into a JPEG, behind its first header part. The picture itself isn't touched. */
export const addIcc = (jpeg: Uint8Array, profile: Uint8Array): Bytes => {
  const count = Math.ceil(profile.length / MOST);
  if (!count || count > 255) return concatBytes(jpeg);
  const isJfif = jpeg[2] === 0xff && jpeg[3] === 0xe0;
  const at = isJfif ? 4 + ((jpeg[4] << 8) | jpeg[5]) : 2;
  const parts = Array.from({ length: count }, (_, index) => {
    const body = profile.subarray(index * MOST, (index + 1) * MOST);
    const length = body.length + LABEL.length + 4;
    return concatBytes(
      Uint8Array.of(0xff, 0xe2, length >> 8, length & 255),
      new TextEncoder().encode(LABEL),
      Uint8Array.of(index + 1, count),
      body,
    );
  });
  return concatBytes(jpeg.subarray(0, at), ...parts, jpeg.subarray(at));
};
