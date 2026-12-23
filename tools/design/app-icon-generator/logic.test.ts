import { describe, expect, it } from "vitest";

import {
  iconFiles,
  MANIFEST_ICONS,
  SAFE,
  safePercent,
  textFiles,
  type Platform,
} from "./logic";

/** Returns the paths of all pictures for some platforms. */
const paths = (...platforms: Platform[]) =>
  iconFiles(new Set(platforms)).map(({ path }) => path);

describe("iconFiles", () => {
  it("has the Android sizes in whole pixels", () => {
    const files = iconFiles(new Set<Platform>(["android"]));
    /** Lists the sizes of one kind of picture. */
    const sizes = (name: string) =>
      files.filter(({ path }) => path.endsWith(name)).map(({ size }) => size);
    expect(sizes("_foreground.png")).toEqual([108, 162, 216, 324, 432]);
    expect(sizes("/ic_launcher.png")).toEqual([48, 72, 96, 144, 192]);
    expect(files).toHaveLength(16);
  });

  it("writes solid icons for Apple", () => {
    const solid = iconFiles(new Set<Platform>(["ios", "android", "web"]))
      .filter((file) => file.solid)
      .map(({ path, size, shape }) => [path, size, shape]);
    expect(solid).toEqual([
      ["ios/AppIcon.appiconset/AppIcon.png", 1024, "square"],
      ["web/apple-touch-icon.png", 180, "square"],
    ]);
  });
});

describe("textFiles", () => {
  it("mentions only pictures that exist", () => {
    const icons = JSON.parse(MANIFEST_ICONS).icons as { src: string }[];
    expect(icons.every(({ src }) => paths("web").includes(`web${src}`))).toBe(
      true,
    );
    const ios = JSON.parse(textFiles(new Set(["ios"]), "#000000")[0].data);
    expect(paths("ios")).toEqual([
      `ios/AppIcon.appiconset/${ios.images[0].filename}`,
    ]);
    const android = textFiles(new Set(["android"]), "#0f766e");
    expect(android.at(-1)!.data).toContain(">#0f766e</color>");
    expect(android).toHaveLength(3);
  });
});

describe("safePercent", () => {
  it("allows round logos to be larger than square ones", () => {
    expect(safePercent(1, SAFE.web)).toBe(80);
    expect(safePercent(Math.SQRT2, SAFE.web)).toBe(56);
    expect(safePercent(Math.SQRT2, SAFE.android)).toBe(64);
  });
});
