import { BUSINESS_KEY, DRAFT_KEY_PREFIX } from "@/lib/storage-keys";

/** The seller's own details, shared by every document tool. */
const BUSINESS_FIELDS = [
  "seller",
  "logo",
  "signature",
  "signatory",
  "bank",
  "upiId",
  "taxNumber",
  "howToPay",
  "accent",
] as const;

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

/**
 * Loads a tool's saved draft with the shared business details, as plain data to be checked; undefined
 * when saving is off. A tool with details of its own gets only its draft.
 */
export const loadSaved = (
  slug: string,
  ownDetails = false,
): object | undefined => {
  const business = readJson(BUSINESS_KEY);
  if (typeof business !== "object" || business === null) return undefined;
  const draft = readJson(DRAFT_KEY_PREFIX + slug);
  if (ownDetails)
    return typeof draft === "object" && draft !== null ? draft : undefined;
  return { ...(typeof draft === "object" && draft), ...business };
};

/**
 * Saves a draft and the business details in it; returns false when the browser refuses, e.g. storage
 * is full. Details a document doesn't have, such as a UPI ID on a salary slip, stay as they were.
 * With `ownDetails`, everything goes in the draft and the business details aren't touched.
 */
export const saveDraft = (
  slug: string,
  draft: object,
  ownDetails = false,
): boolean => {
  const shared: ReadonlySet<string> = new Set(
    ownDetails ? [] : BUSINESS_FIELDS,
  );
  const entries = Object.entries(draft);
  const kept = readJson(BUSINESS_KEY);
  const business = {
    ...(typeof kept === "object" && kept),
    ...Object.fromEntries(entries.filter(([key]) => shared.has(key))),
  };
  const rest = Object.fromEntries(entries.filter(([key]) => !shared.has(key)));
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
