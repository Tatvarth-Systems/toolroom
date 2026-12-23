import { flip, type Size } from "../_kit/paper";
import type { View } from "../_kit/placement";
import type { Sheet } from "../_kit/sheet-plan";

/** What happens to one page: how much its content grows, and which part of the grown page the new paper covers. Paper beyond the old edges is empty. */
export type NewPage = { scale: number; view: View };

/** Empty edges in points, as the page is seen. */
export type Edges = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type PaperOptions = {
  /** Paper in points. */
  paper: Size;
  /** Turns the paper to suit each page. */
  matchPage: boolean;
  /** Whole page on the paper, paper filled with the overhang cut off, or content at its old size. */
  fit: "whole" | "fill" | "keep";
  /** Empty edge in points. */
  margin: number;
};

/** Describes new paper around content that is scaled and placed on it, measured from the top left corner. */
const cover = (
  size: Size,
  paper: Size,
  scale: number,
  [left, top]: readonly [number, number],
): NewPage => {
  const [width, height] = [size.width * scale, size.height * scale];
  return {
    scale,
    view: {
      left: -left / width,
      top: -top / height,
      right: (paper.width - left) / width,
      bottom: (paper.height - top) / height,
    },
  };
};

/** Puts a page on paper of another size. */
export const changePaper = (
  size: Size,
  { paper, matchPage, fit, margin }: PaperOptions,
): NewPage => {
  const lies = size.width > size.height;
  const target =
    matchPage && lies !== paper.width > paper.height ? flip(paper) : paper;
  const [across, down] = [
    (target.width - 2 * margin) / size.width,
    (target.height - 2 * margin) / size.height,
  ];
  const scale = {
    whole: Math.min(across, down),
    fill: Math.max(across, down),
    keep: 1,
  }[fit];
  return cover(size, target, scale, [
    (target.width - size.width * scale) / 2,
    (target.height - size.height * scale) / 2,
  ]);
};

/** Adds empty edges to a page, either by making the paper larger or by making the content smaller. */
export const addEdges = (
  size: Size,
  { top, right, bottom, left }: Edges,
  keepPaper: boolean,
): NewPage => {
  if (!keepPaper)
    return cover(
      size,
      {
        width: size.width + left + right,
        height: size.height + top + bottom,
      },
      1,
      [left, top],
    );
  const room = {
    width: size.width - left - right,
    height: size.height - top - bottom,
  };
  const scale = Math.min(room.width / size.width, room.height / size.height);
  return cover(size, size, scale, [
    left + (room.width - size.width * scale) / 2,
    top + (room.height - size.height * scale) / 2,
  ]);
};

/** Shows a changed page as a sheet, for the preview. */
export const toSheet = (
  size: Size,
  page: number,
  { scale, view }: NewPage,
): Sheet => {
  const [width, height] = [size.width * scale, size.height * scale];
  return {
    width: width * (view.right - view.left),
    height: height * (view.bottom - view.top),
    items: [
      {
        page,
        box: {
          x: -view.left * width,
          y: (view.bottom - 1) * height,
          width,
          height,
        },
      },
    ],
  };
};
