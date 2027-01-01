import { describe, expect, it } from "vitest";

import { KEYS, LAYOUTS } from "./layouts";
import {
  EMPTY,
  nameOf,
  pressKey,
  releaseAll,
  releaseKey,
  summarize,
  tapKey,
} from "./logic";

const a = { code: "KeyA", key: "a" };

describe("layouts", () => {
  it.each(LAYOUTS)(
    "has each key of $label once and none on top of another",
    ({ value }) => {
      const keys = KEYS[value];
      expect(new Set(keys.map(({ code }) => code)).size).toBe(keys.length);
      const clashes = keys.flatMap((one, index) =>
        keys
          .slice(index + 1)
          .filter(
            (two) =>
              one.x < two.x + two.width - 0.001 &&
              two.x < one.x + one.width - 0.001 &&
              one.y < two.y + two.height - 0.001 &&
              two.y < one.y + one.height - 0.001,
          )
          .map((two) => `${one.code} and ${two.code}`),
      );
      expect(clashes).toEqual([]);
    },
  );
  it("has 104 keys on a full keyboard", () =>
    expect(KEYS.full).toHaveLength(104));
});

describe("pressing keys", () => {
  it("counts a held key once and remembers the most at once", () => {
    let test = pressKey(EMPTY, { ...a, time: 0 });
    test = pressKey(test, { ...a, time: 30 });
    test = pressKey(test, { code: "KeyB", key: "b", time: 60 });
    expect(test.counts).toEqual({ KeyA: 1, KeyB: 1 });
    expect(test.most).toBe(2);
    expect(releaseAll(test).held).toEqual([]);
  });
  it("notices a switch that bounces, but not quick typing", () => {
    let test = pressKey(EMPTY, { ...a, time: 0 });
    test = releaseKey(test, { ...a, time: 80 });
    test = pressKey(test, { ...a, time: 95 });
    expect(test.bounces).toEqual({ KeyA: 1 });
    test = releaseKey(test, { ...a, time: 180 });
    test = pressKey(test, { ...a, time: 260 });
    expect(test.bounces).toEqual({ KeyA: 1 });
  });
  it("counts Print Screen, which only reports the release", () => {
    const test = releaseKey(EMPTY, {
      code: "PrintScreen",
      key: "PrintScreen",
      time: 5,
    });
    expect(test.counts).toEqual({ PrintScreen: 1 });
    expect(test.held).toEqual([]);
  });
  it("doesn't leave Caps Lock of a Mac held", () => {
    const caps = { code: "CapsLock", key: "CapsLock" };
    const test = tapKey(tapKey(EMPTY, { ...caps, time: 0 }), {
      ...caps,
      time: 900,
    });
    expect(test).toMatchObject({ held: [], counts: { CapsLock: 2 }, most: 1 });
    expect(test.bounces).toEqual({});
  });
  it("ignores the release of a key that was pressed elsewhere", () =>
    expect(releaseKey(EMPTY, { ...a, time: 5 }).counts).toEqual({}));
  it("lets go of all keys with Command", () => {
    let test = pressKey(EMPTY, { code: "MetaLeft", key: "Meta", time: 0 });
    test = pressKey(test, { ...a, time: 10 });
    expect(
      releaseKey(test, { code: "MetaLeft", key: "Meta", time: 90 }).held,
    ).toEqual([]);
  });
  it("keeps twelve presses", () => {
    let test = EMPTY;
    for (let time = 0; time < 30; time += 1)
      test = pressKey(test, { code: `K${time}`, key: "x", time });
    expect(test.log).toHaveLength(12);
    expect(test.log[0].code).toBe("K29");
  });
});

describe("summary", () => {
  it("leaves out keys that no page can see", () => {
    const { total, left } = summarize(EMPTY, "mac");
    expect(left).not.toContain("Fn");
    expect(total).toBe(left.length);
  });
  it("lists keys that aren't in the picture", () => {
    const test = pressKey(EMPTY, { code: "IntlRo", key: "ro", time: 0 });
    expect(summarize(test, "full").others).toEqual(["IntlRo"]);
  });
  it("names keys as people do", () => {
    expect(nameOf("ShiftLeft", "full")).toBe("Shift left");
    expect(nameOf("Numpad7", "full")).toBe("7 on the number pad");
    expect(nameOf("AudioVolumeUp", "full")).toBe("Audio Volume Up");
  });
});
