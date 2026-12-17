import { BUSINESS_KEY, DRAFT_KEY_PREFIX } from "@/lib/storage-keys";

import { BLANK_DRAFT, parseDraft } from "./draft";
import type { DocumentDraft } from "./types";

/** The seller's own details, shared by every document tool. */
const BUSINESS_FIELDS = [
  "seller",
  "logo",
  "signature",
  "signatory",
  "bank",
  "upiId",
  "accent",
] as const satisfies readonly (keyof DocumentDraft)[];

/** Parses stored JSON, or returns undefined when it is missing or damaged. */
const readJson = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};

/** Says whether the visitor has asked for business details to be kept in this browser. */
export const isRemembering = (): boolean => {
  try {
    return localStorage.getItem(BUSINESS_KEY) !== null;
  } catch {
    return false;
  }
};

/** Splits a draft into the shared business details and everything else. */
const split = (draft: DocumentDraft) => {
  const entries = Object.entries(draft);
  const shared: ReadonlySet<string> = new Set(BUSINESS_FIELDS);
  return {
    business: Object.fromEntries(entries.filter(([key]) => shared.has(key))),
    rest: Object.fromEntries(entries.filter(([key]) => !shared.has(key))),
  };
};

/** Loads a tool's saved draft with the shared business details, or undefined when nothing is saved. */
export const loadDraft = (slug: string): DocumentDraft | undefined => {
  const business = readJson(BUSINESS_KEY);
  if (typeof business !== "object" || business === null) return undefined;
  const draft = readJson(DRAFT_KEY_PREFIX + slug);
  return parseDraft({
    ...BLANK_DRAFT,
    ...(typeof draft === "object" && draft),
    ...business,
  });
};

/** Saves a draft and the business details in it; returns false when the browser refuses, e.g. storage is full. */
export const saveDraft = (slug: string, draft: DocumentDraft): boolean => {
  const { business, rest } = split(draft);
  try {
    localStorage.setItem(BUSINESS_KEY, JSON.stringify(business));
    localStorage.setItem(DRAFT_KEY_PREFIX + slug, JSON.stringify(rest));
    return true;
  } catch {
    return false;
  }
};

/** Deletes the business details and every document tool's draft from this browser. */
export const forgetAll = () => {
  try {
    Object.keys(localStorage)
      .filter((key) => key === BUSINESS_KEY || key.startsWith(DRAFT_KEY_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage blocked: nothing was saved either.
  }
};
