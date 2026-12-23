import { flip, MM, paperSize, type PaperName, type Size } from "../_kit/paper";

/** Size of a picture as shown before the visitor turns it, and that turn in degrees clockwise. */
export type PictureShape = Size & { turn: number };

export type LayoutSettings = {
  /** A paper size, or pages with the shape of the pictures. */
  paper: PaperName | "picture";
  /** Auto turns each page to suit its pictures. */
  direction: "auto" | "portrait" | "landscape";
  /** Whether a picture is shown whole, or fills its space and loses its edges. */
  fit: "whole" | "fill";
  /** White edge, and the gap between pictures, in millimeters. */
  margin: number;
  perPage: 1 | 2 | 4;
};

/** A picture on a page, in points from the upper left corner. */
export type Placed = {
  /** Position of the picture in the list. */
  index: number;
  left: number;
  top: number;
  width: number;
  height: number;
  /** Area outside of which nothing is shown. */
  clip?: { left: number; top: number; width: number; height: number };
};

export type PagePlan = Size & { pictures: Placed[] };

/** Longer side of a page that has the shape of its picture, in points; that of A4. */
const LONG_SIDE = 297 * MM;

/** Gives the size of a picture after its turn. */
const turned = ({ width, height, turn }: PictureShape): Size =>
  turn % 180 ? { width: height, height: width } : { width, height };

/** Puts a picture into an area. */
const place = (
  index: number,
  { width, height }: Size,
  area: { left: number; top: number; width: number; height: number },
  fit: LayoutSettings["fit"],
): Placed => {
  const [across, down] = [area.width / width, area.height / height];
  // A small picture isn't blown up: one point for each pixel is coarse enough.
  const scale =
    fit === "fill" ? Math.max(across, down) : Math.min(across, down, 1);
  const size = { width: width * scale, height: height * scale };
  return {
    index,
    left: area.left + (area.width - size.width) / 2,
    top: area.top + (area.height - size.height) / 2,
    ...size,
    ...(fit === "fill" && { clip: area }),
  };
};

/** Lays pictures out on pages. */
export const planPages = (
  shapes: readonly PictureShape[],
  { paper, direction, fit, margin, perPage }: LayoutSettings,
): PagePlan[] => {
  const edge = margin * MM;
  if (paper === "picture")
    return shapes.map((shape, index) => {
      const size = turned(shape);
      const scale = LONG_SIDE / Math.max(size.width, size.height);
      const [width, height] = [size.width * scale, size.height * scale];
      return {
        width: width + edge * 2,
        height: height + edge * 2,
        pictures: [{ index, left: edge, top: edge, width, height }],
      };
    });

  const upright = paperSize(paper);
  const pages: PagePlan[] = [];
  for (let start = 0; start < shapes.length; start += perPage) {
    const group = shapes.slice(start, start + perPage).map(turned);
    const wide = group.filter(({ width, height }) => width > height).length;
    const isMostlyWide = wide > group.length / 2;
    // Two wide pictures fit best above each other on an upright page.
    const suits = perPage === 2 ? !isMostlyWide : isMostlyWide;
    const isLandscape =
      direction === "landscape" || (direction === "auto" && suits);
    const page = isLandscape ? flip(upright) : upright;
    const columns = perPage === 4 || (perPage === 2 && isLandscape) ? 2 : 1;
    const rows = perPage / columns;
    // A wide margin on small paper still has to leave room for the picture.
    const gap = Math.min(edge, page.width * 0.2, page.height * 0.2);
    const cell = {
      width: (page.width - gap * (columns + 1)) / columns,
      height: (page.height - gap * (rows + 1)) / rows,
    };
    pages.push({
      ...page,
      pictures: group.map((size, index) =>
        place(
          start + index,
          size,
          {
            left: gap + (index % columns) * (cell.width + gap),
            top: gap + Math.floor(index / columns) * (cell.height + gap),
            ...cell,
          },
          fit,
        ),
      ),
    });
  }
  return pages;
};
