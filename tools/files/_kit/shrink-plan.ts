import type { OfficeKind } from "./office";

export type Level = "print" | "screen" | "email";

/** Pixels per inch and quality for each level. */
export const LEVELS: Record<Level, { dpi: number; quality: number }> = {
  print: { dpi: 220, quality: 86 },
  screen: { dpi: 150, quality: 78 },
  email: { dpi: 96, quality: 66 },
};

export type Share =
  "pictures" | "videos" | "sounds" | "fonts" | "embedded" | "rest";

/** Words for what takes up space. */
export const SHARES: readonly { share: Share; label: string }[] = [
  { share: "pictures", label: "Pictures" },
  { share: "videos", label: "Videos" },
  { share: "sounds", label: "Sounds" },
  { share: "fonts", label: "Embedded fonts" },
  { share: "embedded", label: "Embedded files and tables" },
  { share: "rest", label: "Text, layout and the rest" },
];

/** Tells what kind of content a part is. */
export const shareOf = (key: string): Share => {
  if (/\.(mp4|m4v|mov|wmv|avi|mpe?g|mkv|webm)$/.test(key)) return "videos";
  if (/\.(mp3|m4a|wav|wma|aac|aiff?|mid)$/.test(key)) return "sounds";
  if (/\.(fntdata|odttf|ttf|otf)$/.test(key)) return "fonts";
  if (/\/embeddings\//.test(key)) return "embedded";
  return /\/media\//.test(key) ? "pictures" : "rest";
};

export type ShrinkResult = {
  name: string;
  data: Blob;
  before: number;
  kind: OfficeKind;
  /** Pictures that were made smaller, and all that were found. */
  changed: number;
  pictures: number;
  /** Bytes for each kind of content in the new file. */
  shares: Record<Share, number>;
  signed: boolean;
};
