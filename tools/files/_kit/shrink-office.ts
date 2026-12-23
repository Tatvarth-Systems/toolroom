import { openOffice, type Office } from "./office";
import { EMU, findPictures, type Crop, type Picture } from "./office-pictures";
import { explainProblem } from "./problems";
import type { Reduced, Reduction } from "./reduce-picture";
import { splitName } from "./safe-path";
import {
  LEVELS,
  shareOf,
  SHARES,
  type Level,
  type Share,
  type ShrinkResult,
} from "./shrink-plan";
import type { Failure, Report } from "./types";
import { changeAttribute, findAll, readAttribute } from "./xml";

type Reduce = (
  file: Blob,
  reduction: Reduction,
) => Promise<Reduced | undefined>;

/** Longest side to assume when a file doesn't say how large it shows a picture: the width of a slide. */
const FULL = 13.34 * EMU;

/** Reads the size of the slides. */
const slideSize = async (office: Office): Promise<number> => {
  if (office.kind !== "powerpoint") return FULL;
  const [size] = findAll(await office.readXml(office.main), "sldSz");
  return size
    ? Math.max(
        Number(readAttribute(size, "cx")),
        Number(readAttribute(size, "cy")),
      ) || FULL
    : FULL;
};

/** Works out how much of a picture's pixels are enough for the largest place that shows it. */
export const scaleOf = (
  { uses }: Picture,
  dpi: number,
  full: number,
  cropped: boolean,
): Reduction["scaleFor"] => {
  if (uses.some(({ tiled }) => tiled)) return () => 1;
  return (width, height) =>
    Math.max(
      ...uses.map(({ frame, crop }) => {
        const shown = {
          x: Math.max(0.01, 1 - crop.left - crop.right),
          y: Math.max(0.01, 1 - crop.top - crop.bottom),
        };
        const pixels = {
          x: (((frame?.width ?? full) / EMU) * dpi) / shown.x,
          y: (((frame?.height ?? full) / EMU) * dpi) / shown.y,
        };
        // Without a frame, the longer side of the picture fills the page.
        const scale = frame
          ? Math.max(pixels.x / width, pixels.y / height)
          : pixels.x / Math.max(width, height);
        return cropped || scale > 0 ? scale : 1;
      }),
    );
};

/** Says which edges can be cut off for good: only when a single place shows the picture. */
const cutOf = ({ uses }: Picture): Crop | undefined => {
  if (uses.length !== 1 || uses[0].tiled) return undefined;
  const { left, top, right, bottom } = uses[0].crop;
  const edges = [left, top, right, bottom];
  // Negative edges are a margin around the picture, with nothing to cut.
  if (edges.some((edge) => edge < 0) || Math.max(...edges) < 0.01)
    return undefined;
  return left + right < 0.99 && top + bottom < 0.99 ? uses[0].crop : undefined;
};

export type ShrinkInput = {
  files: readonly File[];
  level: Level;
  /** Cuts off what cropping hides. */
  cut: boolean;
};

/** Makes one Office file smaller by its pictures. */
export const shrinkOffice = async (
  file: File,
  { level, cut }: Omit<ShrinkInput, "files">,
  reduce: Reduce,
  report: (share: number) => void = () => undefined,
): Promise<ShrinkResult> => {
  const office = await openOffice(file);
  const { dpi, quality } = LEVELS[level];
  const full = await slideSize(office);
  const { pictures, trees } = await findPictures(office);
  let changed = 0;
  for (const [index, picture] of pictures.entries()) {
    const crop = cut ? cutOf(picture) : undefined;
    const reduced = await reduce(await office.read(picture.key), {
      scaleFor: scaleOf(picture, dpi, full, Boolean(crop)),
      quality,
      crop,
    });
    if (reduced) {
      changed += 1;
      const ending = picture.key.split(".").pop()!;
      if (
        ending === reduced.ending ||
        (ending === "jpeg" && reduced.ending === "jpg")
      )
        office.write(picture.key, reduced.data);
      else office.replace(picture.key, reduced.data, reduced.ending);
      const [{ cropNode, from }] = picture.uses;
      if (crop && cropNode) {
        for (const edge of ["l", "t", "r", "b"])
          changeAttribute(cropNode, edge, undefined);
        office.write(from, trees.get(from)!);
      }
    }
    report((index + 1) / (pictures.length + 1));
  }
  const [stem, ending] = splitName(file.name);
  const made = await office.save(`${stem}-smaller${ending}`, { squeeze: true });
  const smaller = made.data.size < file.size;
  const data = smaller ? made.data : file;
  const shares = Object.fromEntries(
    SHARES.map(({ share }) => [share, 0]),
  ) as Record<Share, number>;
  const saved = smaller ? await openOffice(data) : office;
  for (const key of saved.parts())
    shares[shareOf(key)] += saved.packedSize(key);
  return {
    name: made.name,
    data,
    before: file.size,
    kind: office.kind,
    changed: smaller ? changed : 0,
    pictures: pictures.length,
    shares,
    signed: office.signed && smaller,
  };
};

/** Makes Office files smaller, one after the other. */
export const shrinkOffices = async (
  { files, ...options }: ShrinkInput,
  report?: Report,
): Promise<{ made: ShrinkResult[]; failed: Failure[] }> => {
  const { reducePicture } = await import("./reduce-picture");
  const made: ShrinkResult[] = [];
  const failed: Failure[] = [];
  for (const [index, file] of files.entries())
    try {
      made.push(
        await shrinkOffice(file, options, reducePicture, (share) =>
          report?.(index + share, files.length),
        ),
      );
    } catch (problem) {
      failed.push({ name: file.name, reason: explainProblem(problem) });
    }
  return { made, failed };
};
