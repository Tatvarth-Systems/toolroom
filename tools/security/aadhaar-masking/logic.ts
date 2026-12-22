import type { Cover } from "../_kit/cover";

export type PartId = "number" | "vid" | "qr";

type Part = {
  id: PartId;
  /** Text of the button that adds a cover for this part. */
  label: string;
  /** Written over the cover, as on a masked Aadhaar. */
  text?: string;
  /** Size as a share of the picture's width; `ratio` is width divided by height. */
  width: number;
  ratio: number;
  /** Where the cover first appears, as a share of the picture's height. */
  top: number;
};

/** The parts of an Aadhaar that identify its holder, with covers of a fitting shape. */
export const PARTS: readonly Part[] = [
  {
    id: "number",
    label: "First 8 digits",
    text: "XXXX XXXX",
    width: 0.24,
    ratio: 5,
    top: 0.3,
  },
  {
    id: "vid",
    label: "Virtual ID",
    text: "XXXX XXXX XXXX XXXX",
    width: 0.4,
    ratio: 9,
    top: 0.45,
  },
  { id: "qr", label: "QR code", width: 0.22, ratio: 1, top: 0.55 },
];

/** Makes the cover for a part, placed near the middle for the visitor to drag into place. */
export const coverFor = (
  id: PartId,
  width: number,
  height: number,
): Omit<Cover, "id"> => {
  const part = PARTS.find((item) => item.id === id)!;
  const across = Math.min(
    part.width * width,
    part.ratio * height * (part.ratio > 1 ? 0.2 : 0.4),
  );
  return {
    x: (width - across) / 2,
    y: part.top * height,
    width: across,
    height: across / part.ratio,
    style: "black",
    round: false,
    text: part.text,
  };
};
