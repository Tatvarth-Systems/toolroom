import type { Rect, Size } from "@/tools/image/_kit/size-plan";

/** Width of a place on the profile page divided by its height. */
export const CELL = 3 / 4;
/** Posts beside each other on a profile page. */
export const ACROSS = 3;

/** Shapes a post can have, with the pixels it is saved in. */
export const POSTS = [
  { value: "3:4", label: "Tall, 3:4", width: 1080, height: 1440 },
  { value: "4:5", label: "Portrait, 4:5", width: 1080, height: 1350 },
  { value: "1:1", label: "Square", width: 1080, height: 1080 },
] as const satisfies readonly (Size & { value: string; label: string })[];

export type PostShape = (typeof POSTS)[number]["value"];

/** Gives the shape of the part of a picture that fills some rows of posts. */
export const areaRatio = (rows: number, { width, height }: Size): number =>
  // Posts that are wider than their place reach beyond the outer edges of the grid.
  (ACROSS * CELL + Math.max(0, width / height - CELL)) / rows;

export type Piece = {
  /** Part of the picture that becomes the post. */
  post: Rect;
  /** Part of the post that the profile page shows. */
  shown: Rect;
  /** When it has to be posted, counted from 1. The newest post goes to the top left. */
  turn: number;
};

/** Cuts an area into posts, row by row. Neighbors overlap when a post is wider than what the profile page shows of it. */
export const planPosts = (area: Rect, rows: number, shape: Size): Piece[] => {
  const height = Math.floor(area.height / rows);
  const cell = Math.floor(height * CELL);
  const width = Math.max(
    cell,
    Math.min(
      Math.floor((height * shape.width) / shape.height),
      area.width - (ACROSS - 1) * cell,
    ),
  );
  const over = Math.floor((width - cell) / 2);
  return Array.from({ length: rows * ACROSS }, (_, index) => {
    const post = {
      x: area.x + (index % ACROSS) * cell,
      y: area.y + Math.floor(index / ACROSS) * height,
      width,
      height,
    };
    return {
      post,
      shown: { ...post, x: post.x + over, width: cell },
      turn: rows * ACROSS - index,
    };
  });
};
