import { writeRanges } from "../_kit/page-ranges";
import { PAPERS, type Size } from "../_kit/paper";
import type { Properties } from "../_kit/xmp";
import type { Limits } from "../protect-pdf/limits";

export type FontReport = {
  name: string;
  kind: string;
  /** Whether the letters are in the file: all of them, those in use, or none. */
  state: "full" | "part" | "missing";
  pages: number[];
};

export type Lock = Limits & {
  method: string;
  /** The method can be broken by now. */
  isWeak: boolean;
  assembling: boolean;
};

export type SignatureReport = { signer: string; date: string; reason: string };

/** What a PDF is made of. */
export type Inspection = {
  version: string;
  isLinear: boolean;
  properties: Properties;
  language: string;
  archive: string;
  isAccessible: boolean;
  isTagged: boolean;
  lock?: Lock;
  fonts: FontReport[];
  pictures: number;
  attachments: { name: string; size?: number }[];
  signatures: SignatureReport[];
  fields: number;
  isXfa: boolean;
  comments: number;
  films: number;
  bookmarks: number;
  layers: number;
  startsAction: boolean;
  scripts: number;
  launches: number;
  submits: number;
  links: { address: string; count: number }[];
};

/** Pages of the same size. */
export type SizeGroup = Size & { paper?: string; pages: number[] };

/** Difference in points up to which two sizes count as the same. */
const NEAR = 2;

/** Names a paper size, whichever way it lies. */
export const namePaper = ({ width, height }: Size): string | undefined => {
  const sides = [width, height].sort((a, b) => a - b);
  return PAPERS.find(
    (paper) =>
      Math.abs((paper.width * 72) / 25.4 - sides[0]) <= NEAR &&
      Math.abs((paper.height * 72) / 25.4 - sides[1]) <= NEAR,
  )?.label;
};

/** Puts pages of the same size together, the most common size first. */
export const groupSizes = (sizes: readonly Size[]): SizeGroup[] => {
  const groups: SizeGroup[] = [];
  sizes.forEach(({ width, height }, page) => {
    const group = groups.find(
      (other) =>
        Math.abs(other.width - width) <= NEAR &&
        Math.abs(other.height - height) <= NEAR,
    );
    if (group) group.pages.push(page);
    else
      groups.push({
        width,
        height,
        paper: namePaper({ width, height }),
        pages: [page],
      });
  });
  return groups.sort((a, b) => b.pages.length - a.pages.length);
};

/** Finds the site that an address belongs to, or gives the kind of address. */
export const siteOf = (address: string): string => {
  try {
    const { protocol, hostname, pathname } = new URL(address);
    if (hostname) return hostname.replace(/^www\./, "");
    return protocol === "mailto:" ? pathname.split("?")[0] : protocol;
  } catch {
    return address;
  }
};

/** Writes page numbers for a table, shortened when there are many ranges. */
export const listPages = (pages: readonly number[]): string => {
  const text = writeRanges(pages);
  const parts = text.split(", ");
  return parts.length > 6
    ? `${parts.slice(0, 5).join(", ")} and ${parts.length - 5} more`
    : text;
};
