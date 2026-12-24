import type { Rect } from "@/tools/image/_kit/size-plan";

/** Something to show over a picture while it is made. */
export type GuidePart = {
  area: Rect;
  /** A frame around what stays, or a shape that covers something. */
  look: "frame" | "plate" | "circle";
  label: string;
};

export type SizeGuide = {
  text: string;
  parts: readonly GuidePart[];
  /** Where texts of a template go, when that isn't the whole picture. */
  texts?: Rect;
};

/** Guides for single sizes. Only the inner frame of the YouTube banner is an official figure. Its other frames are widely used, and the rest are estimates. */
export const SIZE_GUIDES: Readonly<Record<string, SizeGuide>> = {
  "youtube-banner": {
    text: "The frames show what computers, tablets and phones keep. Only the inner one is an official figure.",
    parts: [
      {
        area: { x: 0, y: 508, width: 2560, height: 424 },
        look: "frame",
        label: "Computer",
      },
      {
        area: { x: 352, y: 508, width: 1856, height: 424 },
        look: "frame",
        label: "Tablet",
      },
      {
        area: { x: 508, y: 509, width: 1544, height: 422 },
        look: "frame",
        label: "Everywhere",
      },
    ],
  },
  "youtube-thumbnail": {
    text: "YouTube puts the length of the video over the lower right corner.",
    parts: [
      {
        area: { x: 3400, y: 1930, width: 380, height: 170 },
        look: "plate",
        label: "12:34",
      },
    ],
  },
  "linkedin-cover": {
    text: "Your photo covers roughly this part on a computer. On a phone it takes up more.",
    parts: [
      {
        area: { x: 48, y: 190, width: 310, height: 310 },
        look: "circle",
        label: "Photo",
      },
    ],
    texts: { x: 500, y: 20, width: 1060, height: 356 },
  },
  "linkedin-page-cover": {
    text: "The logo covers roughly this part on a computer. On a phone it takes up more.",
    parts: [
      {
        area: { x: 36, y: 130, width: 180, height: 180 },
        look: "plate",
        label: "Logo",
      },
    ],
    texts: { x: 270, y: 0, width: 1200, height: 256 },
  },
};
