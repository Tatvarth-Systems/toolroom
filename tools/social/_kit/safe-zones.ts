import type { Rect, Size } from "@/tools/image/_kit/size-plan";

import type { Basis } from "./platforms";

/** The screen that all zones are measured on. */
export const SCREEN: Size = { width: 1080, height: 1920 };

/** Part of the screen that an app covers with its own things. */
export type CoveredPart = Rect & { label: string };

export type SafeZone = {
  id: string;
  name: string;
  basis: Basis;
  source?: string;
  /** What the figures are based on, in one sentence. */
  note: string;
  parts: readonly CoveredPart[];
};

type Margins = { top: number; bottom: number; left: number; right: number };

/** Turns margins into the four covered edges. The strips at the sides lie between the ones above and below. */
const edges = (
  { top, bottom, left, right }: Margins,
  labels: { top: string; bottom: string; right?: string },
): CoveredPart[] => {
  const { width, height } = SCREEN;
  const between = { y: top, height: height - top - bottom };
  return [
    { x: 0, y: 0, width, height: top, label: labels.top },
    {
      x: 0,
      y: height - bottom,
      width,
      height: bottom,
      label: labels.bottom,
    },
    { x: 0, width: left, ...between, label: "" },
    {
      x: width - right,
      width: right,
      ...between,
      label: labels.right ?? "",
    },
  ];
};

const SINGLE_ZONES: readonly SafeZone[] = [
  {
    id: "reels",
    name: "Instagram and Facebook Reels",
    basis: "official",
    source:
      "https://www.facebook.com/business/ads-guide/update/image/instagram-reels",
    note: "Meta's own figures for ads: about 14% at the top, 35% at the bottom and 6% at each side. Ordinary reels cover a little less.",
    parts: edges(
      { top: 270, bottom: 672, left: 65, right: 65 },
      { top: "Top bar", bottom: "Name, caption, sound and buttons" },
    ),
  },
  {
    id: "stories",
    name: "Instagram and Facebook Stories",
    basis: "reported",
    note: "Widely used for ordinary stories are 14% at the top and 20% at the bottom. For ads Meta names the same figures as for Reels, so use that zone.",
    parts: edges(
      { top: 270, bottom: 384, left: 65, right: 65 },
      { top: "Progress bar and name", bottom: "Reply box" },
    ),
  },
  {
    id: "tiktok",
    name: "TikTok",
    basis: "reported",
    note: "TikTok offers templates for ads without printed numbers. These were measured from them by others. A long caption covers more.",
    parts: [
      ...edges(
        { top: 240, bottom: 660, left: 120, right: 120 },
        { top: "Tabs and search", bottom: "Name, caption and sound" },
      ),
      { x: 780, y: 840, width: 180, height: 420, label: "Buttons" },
    ],
  },
  {
    id: "shorts",
    name: "YouTube Shorts",
    basis: "official",
    source:
      "https://services.google.com/fh/files/misc/universalsafezones-youtube.pdf",
    note: "Google's own figures for upright video ads, which also run in Shorts.",
    parts: edges(
      { top: 288, bottom: 672, left: 48, right: 192 },
      {
        top: "Top bar",
        bottom: "Channel, title and sound",
        right: "Buttons",
      },
    ),
  },
];

/** The zones of all apps, and one that is free in each of them. */
export const SAFE_ZONES: readonly SafeZone[] = [
  {
    id: "all",
    name: "All of them",
    basis: "reported",
    note: "Everything that is covered in at least one of the apps, for a video that you post everywhere.",
    parts: SINGLE_ZONES.flatMap(({ parts }) =>
      parts.map((part) => ({ ...part, label: "" })),
    ),
  },
  ...SINGLE_ZONES,
];

/** Lists the different borders of areas along one direction, inside a stretch. */
const borders = (values: readonly number[], from: number, to: number) =>
  [
    ...new Set([
      from,
      to,
      ...values.filter((value) => value > from && value < to),
    ]),
  ].sort((a, b) => a - b);

/** Gives the share of an area that is covered, from 0 to 1. Parts that overlap count once. */
export const coveredShare = (area: Rect, parts: readonly Rect[]): number => {
  const xs = borders(
    parts.flatMap(({ x, width }) => [x, x + width]),
    area.x,
    area.x + area.width,
  );
  const ys = borders(
    parts.flatMap(({ y, height }) => [y, y + height]),
    area.y,
    area.y + area.height,
  );
  let covered = 0;
  for (let i = 1; i < xs.length; i += 1)
    for (let j = 1; j < ys.length; j += 1) {
      const [x, y] = [(xs[i - 1] + xs[i]) / 2, (ys[j - 1] + ys[j]) / 2];
      const isCovered = parts.some(
        (part) =>
          x > part.x &&
          x < part.x + part.width &&
          y > part.y &&
          y < part.y + part.height,
      );
      if (isCovered) covered += (xs[i] - xs[i - 1]) * (ys[j] - ys[j - 1]);
    }
  return covered / (area.width * area.height);
};
