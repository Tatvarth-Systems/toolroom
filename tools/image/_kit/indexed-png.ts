import { concatBytes, type Bytes } from "@/tools/developer/_kit/bytes";
import { pngChunk } from "@/tools/security/_kit/image-parts";

import type { Indexed } from "./palette";

/** Compresses bytes the way PNG expects. */
const deflate = async (bytes: Bytes): Promise<Uint8Array> =>
  new Uint8Array(
    await new Response(
      new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate")),
    ).arrayBuffer(),
  );

/** Writes a PNG that stores a list of colors and one byte per pixel. */
export const writeIndexedPng = async ({
  width,
  height,
  pixels,
  colors,
}: Indexed): Promise<Bytes> => {
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 3], 8); // 8 bits per pixel, which stand for a color of the list
  const rows = new Uint8Array((width + 1) * height);
  for (let y = 0; y < height; y += 1)
    rows.set(pixels.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  const opacity = colors.map(([, , , a]) => a).filter((a) => a < 255);
  return concatBytes(
    Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
    pngChunk("IHDR", header),
    pngChunk("PLTE", Uint8Array.from(colors.flatMap(([r, g, b]) => [r, g, b]))),
    ...(opacity.length ? [pngChunk("tRNS", Uint8Array.from(opacity))] : []),
    pngChunk("IDAT", await deflate(rows)),
    pngChunk("IEND", new Uint8Array()),
  );
};
