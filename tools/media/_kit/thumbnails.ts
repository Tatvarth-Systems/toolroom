import { CanvasSink } from "mediabunny";

import { mainTracks, openInput } from "./open";

/** Draws small pictures from evenly spaced moments of a video. */
export const makeThumbnails = async ({
  file,
  count,
  height,
}: {
  file: File;
  count: number;
  height: number;
}): Promise<ImageBitmap[]> => {
  const input = await openInput(file);
  const { video } = await mainTracks(input);
  if (!video || !(await video.canDecode())) return [];
  const [start, end] = await Promise.all([
    video.getFirstTimestamp(),
    video.computeDuration(),
  ]);
  const sink = new CanvasSink(video, { height, poolSize: 1 });
  const moments = Array.from(
    { length: count },
    (_, index) => start + ((end - start) * (index + 0.5)) / count,
  );
  const pictures: ImageBitmap[] = [];
  for await (const frame of sink.canvasesAtTimestamps(moments))
    if (frame) pictures.push(await createImageBitmap(frame.canvas));
  return pictures;
};
