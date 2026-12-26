import { CanvasSink, type InputVideoTrack } from "mediabunny";

import type { Size } from "@/tools/image/_kit/size-plan";

import { writeTime } from "../_kit/clock";
import { mainTracks, openInput } from "../_kit/open";
import { NO_PICTURE, PICTURE_UNREADABLE, Problem } from "../_kit/problems";
import type { Report } from "../_kit/types";
import { nameMoment, planSheet } from "./logic";

export type PictureFormat = "jpg" | "png";

/** A picture taken from a video. */
export type Frame = Size & { name: string; data: Blob; time: number };

/** Pictures larger than this can't be drawn on many devices. */
const MOST_PIXELS = 50_000_000;

/** Writes a canvas into a file. */
const save = (canvas: OffscreenCanvas, format: PictureFormat): Promise<Blob> =>
  canvas.convertToBlob(
    format === "png"
      ? { type: "image/png" }
      : { type: "image/jpeg", quality: 0.92 },
  );

/** Opens the picture of a video. */
const openPicture = async (
  file: File,
): Promise<{ video: InputVideoTrack; first: number }> => {
  const { video } = await mainTracks(await openInput(file));
  if (!video) throw new Problem(NO_PICTURE);
  if (!(await video.canDecode())) throw new Problem(PICTURE_UNREADABLE);
  return { video, first: await video.getFirstTimestamp() };
};

/** Saves the pictures of a video at given moments, in rising order. */
export const takeFrames = async (
  {
    file,
    times,
    format,
    stem,
  }: {
    file: File;
    times: readonly number[];
    format: PictureFormat;
    stem: string;
  },
  report: Report,
): Promise<{ frames: Frame[] }> => {
  const { video, first } = await openPicture(file);
  const sink = new CanvasSink(video, { poolSize: 1 });
  const frames: Frame[] = [];
  let index = 0;
  for await (const picture of sink.canvasesAtTimestamps(
    times.map((time) => Math.max(first, time)),
  )) {
    const time = times[index];
    index += 1;
    report(index, times.length);
    if (!picture) continue;
    const canvas = picture.canvas as OffscreenCanvas;
    frames.push({
      name: `${stem}-${nameMoment(time)}.${format}`,
      data: await save(canvas, format),
      time,
      width: canvas.width,
      height: canvas.height,
    });
  }
  return { frames };
};

/** Draws pictures of a video side by side on one sheet. */
export const makeSheet = async (
  {
    file,
    times,
    columns,
    width,
    showTimes,
    isDark,
    format,
    stem,
  }: {
    file: File;
    times: readonly number[];
    columns: number;
    width: number;
    /** Writes the time into the corner of each picture. */
    showTimes: boolean;
    isDark: boolean;
    format: PictureFormat;
    stem: string;
  },
  report: Report,
): Promise<{ frames: Frame[] }> => {
  const { video, first } = await openPicture(file);
  const { cell, gap, sheet } = planSheet(
    {
      width: await video.getDisplayWidth(),
      height: await video.getDisplayHeight(),
    },
    { width, columns, rows: Math.ceil(times.length / columns) },
  );
  if (sheet.width * sheet.height > MOST_PIXELS)
    throw new Problem(
      `The sheet would be ${sheet.width} × ${sheet.height} pixels, which is too large. Choose fewer pictures or a smaller width.`,
    );
  const canvas = new OffscreenCanvas(sheet.width, sheet.height);
  const context = canvas.getContext("2d")!;
  context.fillStyle = isDark ? "#111111" : "#ffffff";
  context.fillRect(0, 0, sheet.width, sheet.height);
  const letter = Math.max(10, Math.round(cell.width / 16));
  context.font = `600 ${letter}px sans-serif`;
  context.textBaseline = "middle";
  const sink = new CanvasSink(video, { ...cell, fit: "fill", poolSize: 1 });
  let index = 0;
  for await (const picture of sink.canvasesAtTimestamps(
    times.map((time) => Math.max(first, time)),
  )) {
    const x = gap + (index % columns) * (cell.width + gap);
    const y = gap + Math.floor(index / columns) * (cell.height + gap);
    if (picture) context.drawImage(picture.canvas, x, y);
    if (showTimes) {
      const text = writeTime(times[index]);
      const box = context.measureText(text).width + letter;
      const down = letter * 1.6;
      context.fillStyle = "rgb(0 0 0 / 0.65)";
      context.fillRect(x + cell.width - box, y + cell.height - down, box, down);
      context.fillStyle = "#ffffff";
      context.fillText(
        text,
        x + cell.width - box + letter / 2,
        y + cell.height - down / 2,
      );
    }
    index += 1;
    report(index, times.length);
  }
  return {
    frames: [
      {
        name: `${stem}-sheet.${format}`,
        data: await save(canvas, format),
        time: 0,
        ...sheet,
      },
    ],
  };
};
