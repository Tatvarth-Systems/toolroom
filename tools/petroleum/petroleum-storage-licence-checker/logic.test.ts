import { expect, it } from "vitest";

import { checkStorage, type Stock } from "./logic";

const PLAIN = { isSold: false, isForEngine: false, hasPump: false };

/** Describes one stock. */
const of = (kind: Stock["kind"], litres: number, container = 200): Stock => ({
  kind,
  litres,
  container,
});

it("keeps the free limits of sections 7 and 8", () => {
  expect(checkStorage([of("B", 2500)], PLAIN).form).toBeUndefined();
  expect(checkStorage([of("B", 2501)], PLAIN).form).toBe("XIII");
  expect(checkStorage([of("B", 990, 990)], PLAIN).form).toBeUndefined();
  expect(checkStorage([of("B", 2000, 2000)], PLAIN).form).toBe("XV");
  expect(checkStorage([of("A", 30, 25)], PLAIN).form).toBeUndefined();
  expect(checkStorage([of("A", 31, 25)], PLAIN).form).toBe("XII");
  expect(checkStorage([of("C", 45_000, 20_000)], PLAIN).form).toBeUndefined();
  expect(checkStorage([of("C", 45_001, 20_000)], PLAIN).form).toBe("XV");
  expect(
    checkStorage([of("none", 90_000, 20_000)], PLAIN).form,
  ).toBeUndefined();
});

it("gives both reasons for a large diesel tank", () => {
  expect(checkStorage([of("B", 5000, 5000)], PLAIN).reasons).toHaveLength(2);
});

it("knows engines, sale and pumps", () => {
  expect(
    checkStorage([of("A", 100, 25)], { ...PLAIN, isForEngine: true }).form,
  ).toBeUndefined();
  expect(checkStorage([of("A", 20, 20)], { ...PLAIN, isSold: true }).form).toBe(
    "XII",
  );
  expect(
    checkStorage([of("B", 20_000, 20_000)], { ...PLAIN, hasPump: true }).form,
  ).toBe("XIV");
});

it("follows the First Schedule for drums", () => {
  expect(checkStorage([of("A", 300)], PLAIN).form).toBe("XII");
  expect(checkStorage([of("A", 301)], PLAIN).form).toBe("XVI");
  expect(checkStorage([of("B", 25_000)], PLAIN).form).toBe("XIII");
  expect(checkStorage([of("B", 25_001)], PLAIN).form).toBe("XVI");
  expect(checkStorage([of("C", 50_000)], PLAIN).form).toBe("XVI");
  expect(checkStorage([of("B", 200), of("C", 200)], PLAIN).form).toBe("XVI");
});

it("lists the duties for furnace oil without a licence", () => {
  const { duties } = checkStorage([of("C", 20_000, 20_000)], PLAIN);
  expect(duties).toHaveLength(3);
  expect(checkStorage([of("C", 3000)], PLAIN).duties[0]).toContain("shed");
});
