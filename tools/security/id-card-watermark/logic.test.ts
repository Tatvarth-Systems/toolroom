import { expect, it } from "vitest";

import { markText, tile } from "./logic";

it("writes the purpose and the date", () => {
  expect(markText("  SIM card,\n Airtel shop ", "23 Dec 2026")).toBe(
    "Only for SIM card, Airtel shop · 23 Dec 2026",
  );
  expect(markText("Only for HDFC loan")).toBe("Only for HDFC loan");
  expect(markText("  ", "23 Dec 2026")).toBe("");
});

it("leaves no large part of the picture without text", () => {
  const [width, height, textWidth, letters] = [1000, 630, 400, 30];
  const places = tile(width, height, textWidth, letters);
  const reach = Math.hypot(width, height) / 2;
  for (let y = -reach; y <= reach; y += 20)
    for (let x = -reach; x <= reach; x += 20)
      expect(
        places.some(
          (place) =>
            Math.abs(place.y - y) <= letters * 1.5 + 1 &&
            x >= place.x - letters * 2 - 1 &&
            x <= place.x + textWidth + letters * 2 + 1,
        ),
      ).toBe(true);
  expect(places.length).toBeLessThan(200);
});
