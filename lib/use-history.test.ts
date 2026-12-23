import { describe, expect, it } from "vitest";

import { step } from "./use-history";

/** Makes an action that adds to a number. */
const add = (by: number, group?: string) => ({
  type: "change" as const,
  change: (value: number) => value + by,
  group,
});
const start = { value: 0, past: [], future: [] };

describe("step", () => {
  it("goes back and forth", () => {
    const two = step(step(start, add(1)), add(1));
    const back = step(two, { type: "undo" });
    expect(back.value).toBe(1);
    expect(step(back, { type: "redo" }).value).toBe(2);
    expect(step(back, add(5)).future).toEqual([]);
  });

  it("undoes the changes of one drag together", () => {
    const dragged = step(step(start, add(1, "drag")), add(1, "drag"));
    expect(dragged.value).toBe(2);
    expect(step(dragged, { type: "undo" }).value).toBe(0);
  });

  it("keeps its state when nothing changed or nothing is left", () => {
    expect(step(start, add(0))).toBe(start);
    expect(step(start, { type: "undo" })).toBe(start);
    expect(step(start, { type: "redo" })).toBe(start);
  });
});
