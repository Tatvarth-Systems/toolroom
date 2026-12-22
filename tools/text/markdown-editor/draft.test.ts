import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readDraft, removeDraft, writeDraft } from "./draft";

/** A small in-memory stand-in for localStorage. */
const memoryStorage = () => {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
};

describe("draft", () => {
  beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it("saves, reads and removes the draft", () => {
    expect(readDraft()).toBeUndefined();
    expect(writeDraft("# Notes")).toBe(true);
    expect(readDraft()).toBe("# Notes");
    removeDraft();
    expect(readDraft()).toBeUndefined();
  });

  it("ignores damaged drafts and blocked storage", () => {
    localStorage.setItem("toolroom-draft-markdown-editor", "{not json");
    expect(readDraft()).toBeUndefined();
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readDraft()).toBeUndefined();
    expect(writeDraft("x")).toBe(false);
    expect(() => removeDraft()).not.toThrow();
  });
});
