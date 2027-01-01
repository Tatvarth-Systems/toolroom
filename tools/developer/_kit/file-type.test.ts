import { expect, it } from "vitest";

import { fromHex } from "./bytes";
import { detectFileType } from "./file-type";

/** Detects the type of a file given its first bytes in hex. */
const detect = (hex: string) => {
  const bytes = fromHex(hex);
  return bytes.ok ? detectFileType(bytes.value)?.extension : undefined;
};

it("recognises files by their first bytes", () => {
  expect(detect("89504e470d0a1a0a00")).toBe("png");
  expect(detect("255044462d312e37")).toBe("pdf");
  expect(detect("524946460000000057454250")).toBe("webp");
  expect(detect("524946460000000057415645")).toBe("wav");
  expect(detect("0000002066747970617669660000")).toBe("avif");
  expect(detect("000000206674797069736f6d")).toBe("mp4");
});

it("returns nothing for text and very short input", () => {
  expect(detect("48656c6c6f")).toBeUndefined();
  expect(detect("")).toBeUndefined();
  // Words that begin like a picture or a song: "BMW cars and", "ID3 tags are".
  expect(detect("424d57206361727320616e64")).toBeUndefined();
  expect(detect("49443320746167732061726520")).toBeUndefined();
});
