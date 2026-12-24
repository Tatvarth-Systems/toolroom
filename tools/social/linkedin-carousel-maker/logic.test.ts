import { describe, expect, it } from "vitest";

import { placeSlide, readSlides } from "./logic";
import { SLIDE_SIZES } from "./sizes";

/** Every letter is half as wide as it is high. */
const measure = (_: unknown, line: string) => line.length / 2;

describe("readSlides", () => {
  it("takes the first line as heading and turns dashes into bullets", () => {
    expect(readSlides("# Five habits\n\nPlan\n- on Sunday\n* in ink")).toEqual([
      { heading: "Five habits", body: "" },
      { heading: "Plan", body: "• on Sunday\n• in ink" },
    ]);
  });

  it("gives nothing for an empty text", () => {
    expect(readSlides("\n \n")).toEqual([]);
  });
});

describe("placeSlide", () => {
  const style = {
    text: "#ffffff",
    accent: "#fde047",
    font: "sans",
    align: "left",
  } as const;

  it.each(SLIDE_SIZES.map((size) => [size.id, size] as const))(
    "keeps heading, body and footer apart on %s",
    (_, size) => {
      for (const index of [0, 1])
        for (const body of ["", "Short.", "a longer explanation ".repeat(30)]) {
          const marks = placeSlide(
            { heading: "A heading of some length that has to wrap", body },
            { index, count: 5, size, style, name: "Your name", measure },
          );
          const areas = marks.map(({ y, size: letters, text }) => {
            const half = (text.split("\n").length * letters * 1.22) / 2;
            return { top: y - half, bottom: y + half };
          });
          const foot = areas[areas.length - 1];
          const main = areas.slice(0, -2);
          expect(main).toHaveLength(body ? 2 : 1);
          expect(main[0].top).toBeGreaterThanOrEqual(0);
          expect(main[main.length - 1].bottom).toBeLessThanOrEqual(foot.top);
          if (body)
            expect(main[0].bottom).toBeLessThanOrEqual(main[1].top + 0.01);
          expect(foot.bottom).toBeLessThanOrEqual(size.height);
        }
    },
  );

  it("counts only when there is more than one slide", () => {
    const [size] = SLIDE_SIZES;
    const setting = { index: 0, count: 1, size, style, name: "", measure };
    expect(placeSlide({ heading: "Hi", body: "" }, setting)).toHaveLength(1);
  });
});
