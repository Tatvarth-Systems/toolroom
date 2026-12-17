import { beforeEach, describe, expect, it, vi } from "vitest";

import { BLANK_DRAFT } from "./draft";
import { forgetAll, isRemembering, loadDraft, saveDraft } from "./storage";

const draft = {
  ...BLANK_DRAFT,
  number: "INV-1",
  upiId: "me@bank",
  seller: { ...BLANK_DRAFT.seller, name: "Me" },
};

beforeEach(() => {
  // A stand-in for the browser's storage: stored items are plain properties, as in the real one.
  const store = Object.create({
    /** Reads an item. */
    getItem(this: Record<string, string>, key: string) {
      return this[key] ?? null;
    },
    /** Saves an item. */
    setItem(this: Record<string, string>, key: string, value: string) {
      this[key] = value;
    },
    /** Deletes an item. */
    removeItem(this: Record<string, string>, key: string) {
      delete this[key];
    },
  });
  vi.stubGlobal("localStorage", store);
});

describe("document storage", () => {
  it("starts empty", () => {
    expect(isRemembering()).toBe(false);
    expect(loadDraft("a")).toBeUndefined();
  });

  it("brings back what was saved", () => {
    expect(saveDraft("a", draft)).toBe(true);
    expect(isRemembering()).toBe(true);
    expect(loadDraft("a")).toEqual(draft);
  });

  it("shares business details, but not the document, between tools", () => {
    saveDraft("a", draft);
    const other = loadDraft("b");
    expect(other?.seller.name).toBe("Me");
    expect(other?.upiId).toBe("me@bank");
    expect(other?.number).toBe("");
  });

  it("forgets every tool's data and nothing else", () => {
    localStorage.setItem("toolroom-favorites", "[]");
    saveDraft("a", draft);
    saveDraft("b", draft);
    forgetAll();
    expect(Object.keys(localStorage)).toEqual(["toolroom-favorites"]);
  });

  it("survives damaged data and blocked storage", () => {
    localStorage.setItem("toolroom-business", "{oops");
    expect(loadDraft("a")).toBeUndefined();
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(isRemembering()).toBe(false);
    expect(saveDraft("a", draft)).toBe(false);
    expect(() => forgetAll()).not.toThrow();
  });
});
