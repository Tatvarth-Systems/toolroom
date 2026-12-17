/** States and union territories by the code that starts a GSTIN, in code order. */
export const GST_STATES: Readonly<Record<string, string>> = {
  "01": "Jammu and Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "31": "Lakshadweep",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "35": "Andaman and Nicobar Islands",
  "36": "Telangana",
  "37": "Andhra Pradesh",
  "38": "Ladakh",
  "97": "Other Territory",
};

/** Codes that were replaced but still turn up on old paperwork. */
const OLD_STATE_CODES: Readonly<Record<string, string>> = {
  "25": "25 was Daman and Diu, which now uses 26",
  "28": "28 was Andhra Pradesh before the 2014 split, which now uses 37",
};

/** What the fourth letter of a PAN says about its holder. */
const PAN_HOLDERS: Readonly<Record<string, string>> = {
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

/** What the fourteenth character says about the registration. */
const REGISTRATION_KINDS: Readonly<Record<string, string>> = {
  Z: "Regular taxpayer",
  C: "Online marketplace collecting tax at source",
  D: "Tax deductor (TDS under GST)",
};

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Characters people mistype for each other, by what the position needs. */
const TO_DIGIT: Readonly<Record<string, string>> = {
  O: "0",
  Q: "0",
  I: "1",
  L: "1",
  Z: "2",
  S: "5",
  G: "6",
  B: "8",
};
const TO_LETTER: Readonly<Record<string, string>> = {
  "0": "O",
  "1": "I",
  "2": "Z",
  "5": "S",
  "6": "G",
  "8": "B",
};

export type GstinParts = {
  stateCode: string;
  state: string;
  pan: string;
  /** Undefined when the PAN's fourth letter isn't a known type. */
  holder?: string;
  /** Which registration this is for the same PAN in the same state: 1–9, then A–Z. */
  entity: string;
  kind: string;
  checkDigit: string;
};

export type GstinCheck = {
  /** The number as checked: capitals, with spaces and hyphens removed. */
  gstin: string;
  valid: boolean;
  /** What is wrong, in a form that can follow the number on screen. */
  problem?: string;
  /** A corrected number that passes every check, when one look-alike swap explains the mistake. */
  suggestion?: string;
  /** Present when the number is valid. */
  parts?: GstinParts;
};

/** Works out the fifteenth character from the first fourteen, or undefined if they hold anything but 0–9 and A–Z. */
export const gstinCheckDigit = (first14: string): string | undefined => {
  if (!/^[0-9A-Z]{14}$/.test(first14)) return undefined;
  const sum = [...first14].reduce((total, character, index) => {
    const product = ALPHABET.indexOf(character) * (index % 2 === 0 ? 1 : 2);
    return total + Math.floor(product / 36) + (product % 36);
  }, 0);
  return ALPHABET[(36 - (sum % 36)) % 36];
};

/** Strips spaces, hyphens and dots, and capitalises, so a number pasted from anywhere can be checked. */
export const normaliseGstin = (text: string): string =>
  text.replace(/[\s.\-\u200b\u2010-\u2015]/g, "").toUpperCase();

/** Returns the first thing wrong with a tidied GSTIN, or undefined when it passes every check. */
const findProblem = (gstin: string): string | undefined => {
  if (/[^0-9A-Z]/.test(gstin))
    return "A GSTIN has only letters and numbers in it";
  if (gstin.length !== 15) {
    return `A GSTIN has 15 characters and this has ${gstin.length}`;
  }
  if (/^\d{4}[A-Z]{3}\d{5}/.test(gstin)) {
    return "This looks like a UIN or a non-resident registration, which follows a different pattern";
  }
  if (!/^\d{2}/.test(gstin)) {
    return "The first two characters must be a state code in digits";
  }
  const code = gstin.slice(0, 2);
  if (OLD_STATE_CODES[code]) return `State code ${OLD_STATE_CODES[code]}`;
  if (!GST_STATES[code]) return `${code} is not a state code`;
  // Tax deductors may be registered on a TAN, which has four letters and five digits.
  const body = gstin.slice(2, 12);
  const isTan = gstin[13] === "D" && /^[A-Z]{4}\d{5}[A-Z]$/.test(body);
  if (!isTan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(body)) {
    return "Characters 3 to 12 must be a PAN: five letters, four digits, one letter";
  }
  if (gstin[12] === "0") return "The 13th character can't be 0";
  if (!REGISTRATION_KINDS[gstin[13]]) {
    return "The 14th character is Z on a regular GSTIN";
  }
  if (gstinCheckDigit(gstin.slice(0, 14)) !== gstin[14]) {
    return "The last character doesn't match the rest, so something is mistyped";
  }
  return undefined;
};

/** Swaps look-alikes such as O and 0 to fit the pattern, and returns the result only if it passes every check. */
const suggestFix = (gstin: string): string | undefined => {
  if (gstin.length !== 15) return undefined;
  const fixed = [...gstin]
    .map((character, index) => {
      const needsDigit = index < 2 || (index >= 7 && index <= 10);
      const needsLetter = (index >= 2 && index <= 6) || index === 11;
      if (needsDigit) return TO_DIGIT[character] ?? character;
      if (needsLetter) return TO_LETTER[character] ?? character;
      return index === 13 && character === "2" ? "Z" : character;
    })
    .join("");
  return fixed !== gstin && !findProblem(fixed) ? fixed : undefined;
};

/** Checks a GSTIN's pattern, state code and check digit. It can't tell whether the number is registered or active. */
export const checkGstin = (text: string): GstinCheck => {
  const gstin = normaliseGstin(text);
  const problem = findProblem(gstin);
  if (problem) {
    return { gstin, valid: false, problem, suggestion: suggestFix(gstin) };
  }
  const stateCode = gstin.slice(0, 2);
  const pan = gstin.slice(2, 12);
  return {
    gstin,
    valid: true,
    parts: {
      stateCode,
      state: GST_STATES[stateCode],
      pan,
      holder: /^[A-Z]{5}/.test(pan) ? PAN_HOLDERS[pan[3]] : undefined,
      entity: gstin[12],
      kind: REGISTRATION_KINDS[gstin[13]],
      checkDigit: gstin[14],
    },
  };
};
