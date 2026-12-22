import { parseCsv } from "../_table/csv";
import { toTable, type Table } from "../_table/table";

/** What a spreadsheet column holds, for building a contact. */
export type ContactField =
  | "ignore"
  | "fullName"
  | "first"
  | "middle"
  | "last"
  | "prefix"
  | "nickname"
  | "mobile"
  | "homePhone"
  | "workPhone"
  | "phone"
  | "email"
  | "workEmail"
  | "organization"
  | "title"
  | "address"
  | "street"
  | "city"
  | "region"
  | "postcode"
  | "country"
  | "birthday"
  | "website"
  | "note"
  | "groups";

export const FIELD_LABELS: Record<ContactField, string> = {
  ignore: "Don't use",
  fullName: "Full name",
  first: "First name",
  middle: "Middle name",
  last: "Last name",
  prefix: "Prefix (Mr, Dr…)",
  nickname: "Nickname",
  mobile: "Mobile",
  homePhone: "Home phone",
  workPhone: "Work phone",
  phone: "Other phone",
  email: "Email",
  workEmail: "Work email",
  organization: "Company",
  title: "Job title",
  address: "Full address",
  street: "Street",
  city: "City",
  region: "State / region",
  postcode: "PIN / ZIP code",
  country: "Country",
  birthday: "Birthday",
  website: "Website",
  note: "Notes",
  groups: "Groups / labels",
};

/** Header patterns that suggest a field, checked in order; the first match wins. */
const GUESSES: [RegExp, ContactField][] = [
  [
    /^(?:full ?name|name|contact ?name|display ?name|fn|customer ?name|student ?name|person)$/,
    "fullName",
  ],
  [/^(?:first|first ?name|given ?name|fname|forename)$/, "first"],
  [/^(?:middle|middle ?name)$/, "middle"],
  [/^(?:last|last ?name|surname|family ?name|lname)$/, "last"],
  [/^(?:prefix|salutation|title prefix|honorific)$/, "prefix"],
  [/^(?:nick ?name|nickname)$/, "nickname"],
  [/(?:mobile|cell|whatsapp)/, "mobile"],
  [
    /^(?:home|residence|landline)(?: (?:phone|tel|no|number))?$|\b(?:home|landline)\b.*\b(?:phone|tel)\b/,
    "homePhone",
  ],
  [
    /\b(?:work|office|business)\b.*\b(?:phone|tel)\b|\b(?:phone|tel)\b.*\b(?:work|office)\b/,
    "workPhone",
  ],
  [/\b(?:phone|telephone|tel|ph ?no|contact ?(?:no|number))\b/, "phone"],
  [/(?:work|office|business).*e-?mail/, "workEmail"],
  [/e-?mail/, "email"],
  [
    /^(?:company|organi[sz]ation|org|business|firm|employer|company ?name)$/,
    "organization",
  ],
  [/^(?:job ?title|title|designation|position|role)$/, "title"],
  [/^(?:address|full ?address|postal ?address)$/, "address"],
  [
    /^(?:street|address ?(?:line)? ?1|address ?line|street ?address|area|locality)$/,
    "street",
  ],
  [/^(?:city|town|district)$/, "city"],
  [/^(?:state|region|province|county)$/, "region"],
  [
    /^(?:pin|pin ?code|pincode|zip|zip ?code|postcode|postal ?code)$/,
    "postcode",
  ],
  [/^country$/, "country"],
  [/^(?:birthday|dob|date ?of ?birth|bday|birth ?date)$/, "birthday"],
  [/^(?:website|url|web|homepage|site)$/, "website"],
  [/^(?:notes?|remarks?|comments?|description)$/, "note"],
  [/^(?:groups?|labels?|categor(?:y|ies)|tags?)$/, "groups"],
];

/** Guesses each column's field from its header; every field except phones, emails and ignore is used at most once. */
export const guessMapping = (headers: readonly string[]): ContactField[] => {
  const used = new Set<ContactField>();
  const repeatable = new Set<ContactField>([
    "mobile",
    "homePhone",
    "workPhone",
    "phone",
    "email",
    "workEmail",
  ]);
  return headers.map((header) => {
    const key = header
      .toLowerCase()
      .replace(/[_.\-#]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const match = GUESSES.find(
      ([pattern, field]) =>
        pattern.test(key) && (repeatable.has(field) || !used.has(field)),
    );
    const field = match?.[1] ?? "ignore";
    used.add(field);
    return field;
  });
};

export type VcardVersion = "3.0" | "4.0";

export type VcfOptions = {
  version: VcardVersion;
  /** Calling code added to local numbers, e.g. "91"; empty leaves numbers as typed. */
  countryCode: string;
  /** How to read dates like 05/04/1990. */
  dateOrder: "dmy" | "mdy";
};

/** Digits in a national number for countries whose local numbers can be recognised safely. */
const NATIONAL_LENGTH: Record<string, number> = {
  "91": 10,
  "1": 10,
  "44": 10,
  "971": 9,
  "61": 9,
  "65": 8,
  "966": 9,
  "977": 10,
};

/** Adds the country code to a local number when it clearly is one; anything else is kept as typed. */
export const normalisePhone = (raw: string, countryCode: string): string => {
  const text = raw.trim();
  if (!text || !countryCode) return text;
  if (text.startsWith("+")) return text;
  const digits = text.replace(/[\s().-]/g, "");
  if (!/^\d+$/.test(digits)) return text;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  const length = NATIONAL_LENGTH[countryCode];
  if (!length) return text;
  const trunk = digits.length === length + 1 && digits.startsWith("0");
  const national = trunk ? digits.slice(1) : digits;
  if (national.length === length) {
    // Without the leading 0, only Indian mobile numbers (starting 6 to 9) are safe to assume.
    if (countryCode === "91" && !trunk && !/^[6-9]/.test(national)) return text;
    return `+${countryCode}${national}`;
  }
  if (
    national.length === length + countryCode.length &&
    national.startsWith(countryCode)
  )
    return `+${national}`;
  return text;
};

/** Splits a cell that holds several numbers, such as "98450 12345 / 080 2222 3333". */
export const splitPhones = (cell: string): string[] => {
  const parts = cell.split(/\s*[;,/|]\s*/).filter(Boolean);
  return parts.length > 1 &&
    parts.every((part) => part.replace(/\D/g, "").length >= 6)
    ? parts
    : cell.trim()
      ? [cell.trim()]
      : [];
};

/** Splits a cell that holds several emails. */
const splitEmails = (cell: string): string[] =>
  cell.split(/[\s;,]+/).filter((part) => part.includes("@"));

/** Reads a birthday in ISO, day-first or month-first form; returns YYYY-MM-DD or "". */
export const parseBirthday = (text: string, order: "dmy" | "mdy"): string => {
  const value = text.trim();
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(value);
  const local = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(value);
  let parts: [number, number, number] | null = null;
  if (iso) parts = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  else if (local) {
    const [a, b] = [Number(local[1]), Number(local[2])];
    const [day, month] = order === "dmy" ? [a, b] : [b, a];
    parts = [Number(local[3]), month, day];
  }
  if (!parts) return "";
  const [year, month, day] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

/** Escapes text for a vCard value: backslash, comma, semicolon and line breaks. */
export const escapeValue = (text: string): string =>
  text
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\r\n|\r|\n/g, "\\n");

const encoder = new TextEncoder();

/** Folds a line at 75 bytes without splitting a character, as the vCard standard asks. */
export const foldLine = (line: string): string => {
  if (encoder.encode(line).length <= 75) return line;
  const out: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    const limit = out.length === 0 ? 75 : 74;
    if (size + bytes > limit) {
      out.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += bytes;
  }
  out.push(current);
  return out.join("\r\n ");
};

/** Builds one vCard from a row; returns null when the row has no name, phone or email. */
export const rowToVcard = (
  row: readonly string[],
  mapping: readonly ContactField[],
  options: VcfOptions,
): string | null => {
  const single = (field: ContactField) => {
    const index = mapping.indexOf(field);
    return index < 0 ? "" : (row[index] ?? "").trim();
  };
  const all = (field: ContactField) =>
    mapping.flatMap((entry, index) =>
      entry === field ? [(row[index] ?? "").trim()] : [],
    );
  const v4 = options.version === "4.0";
  const type = (name: string) =>
    `;TYPE=${v4 ? name.toLowerCase() : name.toUpperCase()}`;

  let first = single("first");
  let last = single("last");
  const fullName = single("fullName");
  if (!first && !last && fullName) {
    // Splits "Asha Rao" into first and last names for phones that sort by surname.
    const words = fullName.split(/\s+/);
    first = words.length > 1 ? words.slice(0, -1).join(" ") : words[0];
    last = words.length > 1 ? words[words.length - 1] : "";
  }
  const middle = single("middle");
  const prefix = single("prefix");

  const phones: [string, string][] = [
    ...all("mobile").flatMap((cell) =>
      splitPhones(cell).map((value): [string, string] => [value, "cell"]),
    ),
    ...all("homePhone").flatMap((cell) =>
      splitPhones(cell).map((value): [string, string] => [value, "home"]),
    ),
    ...all("workPhone").flatMap((cell) =>
      splitPhones(cell).map((value): [string, string] => [value, "work"]),
    ),
    ...all("phone").flatMap((cell) =>
      splitPhones(cell).map((value): [string, string] => [value, "voice"]),
    ),
  ];
  const emails: [string, string][] = [
    ...all("email").flatMap((cell) =>
      splitEmails(cell).map((value): [string, string] => [value, ""]),
    ),
    ...all("workEmail").flatMap((cell) =>
      splitEmails(cell).map((value): [string, string] => [value, "work"]),
    ),
  ];
  const organization = single("organization");
  const display =
    fullName ||
    [prefix, first, middle, last].filter(Boolean).join(" ") ||
    organization ||
    phones[0]?.[0] ||
    emails[0]?.[0] ||
    "";
  if (
    !display ||
    (!fullName &&
      !first &&
      !last &&
      !organization &&
      !phones.length &&
      !emails.length)
  )
    return null;

  const lines = [
    "BEGIN:VCARD",
    `VERSION:${options.version}`,
    `FN:${escapeValue(display)}`,
  ];
  lines.push(
    `N:${[last, first, middle, prefix, ""].map(escapeValue).join(";")}`,
  );
  const nickname = single("nickname");
  if (nickname) lines.push(`NICKNAME:${escapeValue(nickname)}`);
  if (organization) lines.push(`ORG:${escapeValue(organization)}`);
  const title = single("title");
  if (title) lines.push(`TITLE:${escapeValue(title)}`);
  for (const [value, kind] of phones) {
    lines.push(
      `TEL${type(kind)}:${normalisePhone(value, options.countryCode)}`,
    );
  }
  for (const [value, kind] of emails)
    lines.push(
      `EMAIL${kind ? type(kind) : v4 ? "" : ";TYPE=INTERNET"}:${value}`,
    );

  const street = [single("address"), single("street")]
    .filter(Boolean)
    .join(", ");
  const city = single("city");
  const region = single("region");
  const postcode = single("postcode");
  const country = single("country");
  if (street || city || region || postcode || country) {
    lines.push(
      `ADR:${["", "", street, city, region, postcode, country].map(escapeValue).join(";")}`,
    );
  }
  const birthday = parseBirthday(single("birthday"), options.dateOrder);
  if (birthday)
    lines.push(`BDAY:${v4 ? birthday.replaceAll("-", "") : birthday}`);
  const website = single("website");
  if (website) lines.push(`URL:${website}`);
  const note = single("note");
  if (note) lines.push(`NOTE:${escapeValue(note)}`);
  const groups = single("groups")
    .split(/\s*(?:[,;|]|:::)\s*/)
    .filter(Boolean);
  if (groups.length)
    lines.push(`CATEGORIES:${groups.map(escapeValue).join(",")}`);
  lines.push("END:VCARD");
  return lines.map(foldLine).join("\r\n");
};

export type VcfResult = { output: string; contacts: number; skipped: number };

/** Builds a .vcf file with one vCard per row of a table; a mapping that doesn't fit the columns is guessed again. */
export const tableToVcf = (
  table: Table,
  mapping: readonly ContactField[] | null,
  options: VcfOptions,
): VcfResult => {
  const fields =
    mapping && mapping.length === table.headers.length
      ? mapping
      : guessMapping(table.headers);
  const cards = table.rows.map((row) => rowToVcard(row, fields, options));
  const kept = cards.filter((card): card is string => card !== null);
  return {
    output: kept.length ? `${kept.join("\r\n")}\r\n` : "",
    contacts: kept.length,
    skipped: cards.length - kept.length,
  };
};

/** Converts CSV text into a .vcf file; returns null for empty input. */
export const csvToVcf = (
  text: string,
  mapping: readonly ContactField[] | null,
  options: VcfOptions,
): VcfResult | null =>
  text.trim()
    ? tableToVcf(toTable(parseCsv(text).rows, true), mapping, options)
    : null;
