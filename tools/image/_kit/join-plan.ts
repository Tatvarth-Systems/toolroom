import type { Rect, Size } from "./size-plan";

export type JoinPlan = { size: Size; photo: Rect; sign: Rect };

/** Fits something into a box without changing its shape, in the middle. */
const inside = (size: Size, box: Rect): Rect => {
  const scale = Math.min(box.width / size.width, box.height / size.height);
  const [width, height] = [size.width * scale, size.height * scale];
  return {
    x: box.x + (box.width - width) / 2,
    y: box.y + (box.height - height) / 2,
    width,
    height,
  };
};

/** Places a signature under a photo or to the right of it; `share` compares the space for the signature with the photo. */
export const planJoin = (
  photo: Size,
  sign: Size,
  { side, share }: { side: "below" | "beside"; share: number },
): JoinPlan => {
  const place = { x: 0, y: 0, width: photo.width, height: photo.height };
  const room =
    side === "below"
      ? { ...place, y: photo.height, height: Math.round(photo.height * share) }
      : { ...place, x: photo.width, width: Math.round(photo.width * share) };
  const edge = Math.min(room.width, room.height) * 0.08;
  return {
    size: { width: room.x + room.width, height: room.y + room.height },
    photo: place,
    sign: inside(sign, {
      x: room.x + edge,
      y: room.y + edge,
      width: room.width - 2 * edge,
      height: room.height - 2 * edge,
    }),
  };
};
