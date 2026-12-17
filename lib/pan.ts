/** What the fourth letter of a PAN says about its holder. */
export const PAN_HOLDERS: Readonly<Record<string, string>> = {
  A: "Association of persons",
  B: "Body of individuals",
  C: "Company",
  F: "Firm or LLP",
  G: "Government body",
  H: "Hindu undivided family",
  J: "Artificial juridical person",
  L: "Local authority",
  P: "Individual",
  T: "Trust",
};

/** Strips spaces and hyphens from a typed PAN and capitalises it. */
export const normalisePan = (text: string): string =>
  text.replace(/[\s-]/g, "").toUpperCase();

/** Says whether text has the pattern of a PAN: five letters, the fourth naming the kind of holder, four digits and a letter. It can't tell whether the PAN exists. */
export const isPan = (text: string): boolean => {
  const pan = normalisePan(text);
  return /^[A-Z]{5}\d{4}[A-Z]$/.test(pan) && pan[3] in PAN_HOLDERS;
};
