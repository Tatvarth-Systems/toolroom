import type { PictureType } from "../_kit/canvas-file";
import type { FoundPicture } from "./logic";

/** Whether pictures keep the format they have, or are all written in one. */
export type SaveAs = "stored" | "png" | "jpg";

/** Shorter sides than this are lines, dots and shadows rather than pictures. */
const TINY = 32;

/** Whether a picture is too small to be of interest to most people. */
export const isTiny = ({
  width,
  height,
}: Pick<FoundPicture, "width" | "height">): boolean =>
  Math.min(width, height) < TINY;

/** Chooses the file format for a picture. */
export const typeOf = (
  { kind }: Pick<FoundPicture, "kind">,
  as: SaveAs,
): PictureType => (as === "stored" ? (kind === "jpeg" ? "jpg" : "png") : as);

/** Names files after the first page that shows them, and numbers those that share a page. */
export const nameFiles = (
  pictures: readonly Pick<FoundPicture, "kind" | "pages">[],
  as: SaveAs,
  base: string,
  count: number,
): string[] => {
  const digits = String(count).length;
  const perPage = new Map<number | undefined, number>();
  return pictures.map((picture) => {
    const [page] = picture.pages;
    const number = (perPage.get(page) ?? 0) + 1;
    perPage.set(page, number);
    const place =
      page === undefined
        ? "other"
        : `page-${String(page + 1).padStart(digits, "0")}`;
    return `${base}-${place}-${number}.${typeOf(picture, as)}`;
  });
};
