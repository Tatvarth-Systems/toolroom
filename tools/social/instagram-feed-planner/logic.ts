import type { Rect, Size } from "@/tools/image/_kit/size-plan";
import { coverRect, type Layout } from "@/tools/image/_kit/tiles";

/** Shape of a post on the profile page. */
export const CELL: Size = { width: 3, height: 4 };

/** Brings an order up to date: new posts go to the top, as on a profile, and removed ones are left out. */
export const syncOrder = (
  order: readonly string[],
  keys: readonly string[],
): string[] => [
  ...keys.filter((key) => !order.includes(key)),
  ...order.filter((key) => keys.includes(key)),
];

/** Moves a post to a place. The ones in between move up. */
export const moveTo = (
  order: readonly string[],
  key: string,
  place: number,
): string[] => {
  const rest = order.filter((other) => other !== key);
  return [...rest.slice(0, place), key, ...rest.slice(place)];
};

/** Finds the part of a picture that the profile page shows. `at` goes from 0, the left or top, to 1. */
export const shownPart = (picture: Size, at: number): Rect =>
  coverRect(picture, CELL, { x: at, y: at, zoom: 1 });

/** Plans a picture of the whole feed. */
export const planFeed = (
  posts: readonly { source?: number; from?: Rect }[],
): Layout => {
  const [width, height, gap] = [360, 480, 6];
  return {
    size: {
      width: 3 * width + 2 * gap,
      height: Math.ceil(posts.length / 3) * (height + gap) - gap,
    },
    background: "#e5e7eb",
    tiles: posts.flatMap(({ source, from }, index) =>
      source === undefined || !from
        ? []
        : [
            {
              source,
              from,
              to: {
                x: (index % 3) * (width + gap),
                y: Math.floor(index / 3) * (height + gap),
                width,
                height,
              },
            },
          ],
    ),
  };
};

/** Names a file by its turn: the last post of the plan is published first. */
export const turnName = (name: string, index: number, count: number): string =>
  `${String(count - index).padStart(Math.max(2, String(count).length), "0")}-${name}`;

/** Brings files that were saved from an earlier plan back into its order, newest first. Others stay as they are. */
export const reopenOrder = <T extends { name: string }>(
  files: readonly T[],
): T[] => {
  const turns = new Map(
    files.map((file) => [file, Number(/^(\d{2,})-/.exec(file.name)?.[1])]),
  );
  return files.every((file) => turns.get(file))
    ? files.toSorted((a, b) => turns.get(b)! - turns.get(a)!)
    : [...files];
};
