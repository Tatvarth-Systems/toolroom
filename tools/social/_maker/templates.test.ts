import { describe, expect, it } from "vitest";

import { wholeOf } from "@/tools/image/_kit/size-plan";

import { IMAGE_SIZES } from "../_kit/image-sizes";
import { coveredShare, SAFE_ZONES } from "../_kit/safe-zones";
import { TEMPLATES } from "../social-image-maker/templates";
import { placeTexts, refitTexts, textArea } from "./templates";

const SQUARE = wholeOf({ width: 1000, height: 1000 });
const STRIP = wholeOf({ width: 1500, height: 500 });

describe("placeTexts", () => {
  it("keeps every template inside the visible part of every size", () => {
    for (const size of IMAGE_SIZES)
      for (const template of TEMPLATES)
        for (const { y, size: letters, text } of placeTexts(
          template,
          textArea(size),
        )) {
          const area = textArea(size);
          const half = (text.split("\n").length * letters * 1.22) / 2;
          expect(y - half, `${template.name} ${size.id}`).toBeGreaterThan(
            area.y,
          );
          expect(y + half, `${template.name} ${size.id}`).toBeLessThan(
            area.y + area.height,
          );
        }
  });

  it("doesn't let the texts of a template overlap", () => {
    for (const template of TEMPLATES) {
      const areas = placeTexts(template, SQUARE).map(({ y, size, text }) => {
        const half = (text.split("\n").length * size * 1.22) / 2;
        return [y - half, y + half];
      });
      areas.slice(1).forEach(([top], index) => {
        expect(top, template.name).toBeGreaterThanOrEqual(areas[index][1] - 1);
      });
    }
  });
});

describe("textArea", () => {
  it("stays clear of what apps cover, apart from the edge of TikTok's buttons", () => {
    const story = IMAGE_SIZES.find(({ id }) => id === "instagram-story")!;
    const area = textArea(story);
    for (const { id, parts } of SAFE_ZONES)
      expect(coveredShare(area, parts), id).toBeLessThan(
        id === "tiktok" || id === "all" ? 0.08 : 0.001,
      );
  });

  it("uses the frame of a banner, and the whole of an ordinary post", () => {
    const [post] = IMAGE_SIZES;
    const banner = IMAGE_SIZES.find(({ id }) => id === "youtube-banner")!;
    expect(textArea(banner)).toEqual(banner.safe);
    expect(textArea(post)).toEqual(wholeOf(post));
  });
});

describe("refitTexts", () => {
  const [text] = placeTexts(TEMPLATES[0], SQUARE);

  it("comes back to the same place when nothing was cut short", () => {
    const back = refitTexts(refitTexts([text], SQUARE, STRIP), STRIP, SQUARE);
    expect(back[0].y).toBeCloseTo(text.y);
    expect(back[0].size).toBeCloseTo(text.size);
  });

  it("pulls texts from far outside back in", () => {
    const [moved] = refitTexts(
      [{ ...text, y: 1900 }],
      wholeOf({ width: 1080, height: 1920 }),
      STRIP,
    );
    expect(moved.y).toBeLessThan(500);
  });
});
