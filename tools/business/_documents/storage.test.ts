import { beforeEach, describe, expect, it, vi } from "vitest";

import { BLANK_DRAFT, parseDraft } from "./draft";
import { forgetAll, isRemembering, loadSaved, saveDraft } from "./storage";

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
    expect(loadSaved("a")).toBeUndefined();
  });

  it("brings back what was saved", () => {
    expect(saveDraft("a", draft)).toBe(true);
    expect(isRemembering()).toBe(true);
    expect(loadSaved("a")).toEqual(draft);
  });

  it("shares business details, but not the document, between tools", () => {
    saveDraft("a", draft);
    const other = parseDraft(loadSaved("b"));
    expect(other?.seller.name).toBe("Me");
    expect(other?.upiId).toBe("me@bank");
    expect(other?.number).toBe("");
  });

  it("keeps shared details a document doesn't have", () => {
    saveDraft("a", draft);
    saveDraft("slip", { seller: draft.seller, number: "1" });
    expect(parseDraft(loadSaved("a"))?.upiId).toBe("me@bank");
  });

  it("keeps a landlord's or employee's details away from the business details", () => {
    saveDraft("a", draft);
    expect(loadSaved("rent", true)).toBeUndefined();
    const rent = { seller: { ...draft.seller, name: "Landlord" }, accent: "x" };
    expect(saveDraft("rent", rent, true)).toBe(true);
    expect(loadSaved("rent", true)).toEqual(rent);
    expect(parseDraft(loadSaved("a"))?.seller.name).toBe("Me");
    forgetAll();
    expect(loadSaved("rent", true)).toBeUndefined();
    saveDraft("rent", rent, true);
    expect(isRemembering()).toBe(true);
    expect(parseDraft(loadSaved("a"))?.seller.name).toBe("");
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
    expect(loadSaved("a")).toBeUndefined();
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
