/** A phone, email, address or website with its type labels, e.g. ["cell"] or ["work"]. */
export type Typed = { value: string; types: string[] };

export type Address = {
  poBox: string;
  extended: string;
  street: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
  types: string[];
};

export type Contact = {
  fullName: string;
  prefix: string;
  first: string;
  middle: string;
  last: string;
  suffix: string;
  nickname: string;
  organization: string;
  department: string;
  title: string;
  phones: Typed[];
  emails: Typed[];
  addresses: Address[];
  websites: Typed[];
  birthday: string;
  note: string;
  groups: string[];
};

type Property = {
  group: string;
  name: string;
  params: Map<string, string[]>;
  value: string;
};

const IGNORED_TYPES = new Set(["pref", "internet", "voice", "x400"]);

/** Joins folded lines back together: a line starting with a space or tab continues the one before. */
export const unfold = (text: string): string[] => {
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);
  const out: string[] = [];
  for (const line of lines) {
    const last = out.length - 1;
    if (
      last >= 0 &&
      /QUOTED-PRINTABLE/i.test(out[last].split(":")[0]) &&
      out[last].endsWith("=")
    ) {
      // A quoted-printable soft line break; a space that follows it belongs to the text.
      out[last] = out[last].slice(0, -1) + line;
    } else if ((line.startsWith(" ") || line.startsWith("\t")) && last >= 0) {
      out[last] += line.slice(1);
    } else {
      out.push(line);
    }
  }
  return out;
};

/** Decodes quoted-printable text (=E0=A4=A8…) in the given character set. */
export const decodeQuotedPrintable = (
  text: string,
  charset = "utf-8",
): string => {
  const bytes: number[] = [];
  for (let index = 0; index < text.length; index += 1) {
    const hex = text.slice(index + 1, index + 3);
    if (text[index] === "=" && /^[0-9A-Fa-f]{2}$/.test(hex)) {
      bytes.push(parseInt(hex, 16));
      index += 2;
    } else {
      for (const byte of new TextEncoder().encode(text[index]))
        bytes.push(byte);
    }
  }
  try {
    return new TextDecoder(charset).decode(new Uint8Array(bytes));
  } catch {
    return new TextDecoder("utf-8").decode(new Uint8Array(bytes));
  }
};

/** Undoes vCard text escapes: \n for a line break, and \, \; \\ for the characters themselves. */
export const unescapeText = (text: string): string =>
  text.replace(/\\([nN,;:\\])/g, (_, char: string) =>
    char === "n" || char === "N" ? "\n" : char,
  );

/** Splits a value on a separator that isn't escaped with a backslash. */
export const splitUnescaped = (
  text: string,
  separator: ";" | ",",
): string[] => {
  const parts: string[] = [];
  let current = "";
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "\\" && index + 1 < text.length) {
      current += char + text[index + 1];
      index += 1;
    } else if (char === separator) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts;
};

/** Splits one unfolded line into group, name, parameters and raw value. */
export const parseLine = (line: string): Property | null => {
  let inQuotes = false;
  let colon = -1;
  for (let index = 0; index < line.length; index += 1) {
    if (line[index] === '"') inQuotes = !inQuotes;
    if (line[index] === ":" && !inQuotes) {
      colon = index;
      break;
    }
  }
  if (colon < 0) return null;
  const [nameWithGroup, ...rawParams] = line.slice(0, colon).split(";");
  const dot = nameWithGroup.lastIndexOf(".");
  const params = new Map<string, string[]>();
  for (const param of rawParams) {
    const equals = param.indexOf("=");
    // vCard 2.1 allows bare types such as TEL;CELL;HOME.
    const [key, value] =
      equals < 0
        ? ["TYPE", param]
        : [param.slice(0, equals), param.slice(equals + 1)];
    const values = value
      .replace(/^"|"$/g, "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
    params.set(key.toUpperCase(), [
      ...(params.get(key.toUpperCase()) ?? []),
      ...values,
    ]);
  }
  return {
    group: dot < 0 ? "" : nameWithGroup.slice(0, dot).toLowerCase(),
    name: (dot < 0
      ? nameWithGroup
      : nameWithGroup.slice(dot + 1)
    ).toUpperCase(),
    params,
    value: line.slice(colon + 1),
  };
};

/** Decodes a property's value, or one part of it, according to its ENCODING and CHARSET parameters. */
const decodedValue = (property: Property, value = property.value): string => {
  const encoding = property.params.get("ENCODING")?.[0]?.toUpperCase();
  const bare = property.params
    .get("TYPE")
    ?.some((type) => type.toUpperCase() === "QUOTED-PRINTABLE");
  if (encoding === "QUOTED-PRINTABLE" || bare) {
    return decodeQuotedPrintable(
      value,
      property.params.get("CHARSET")?.[0] ?? "utf-8",
    );
  }
  return value;
};

/** Reads a property's type labels in lower case, dropping ones that add nothing such as "pref". */
const typesOf = (property: Property, labels: Map<string, string>): string[] => {
  const types = (property.params.get("TYPE") ?? [])
    .map((type) => type.toLowerCase())
    .filter(
      (type) =>
        !IGNORED_TYPES.has(type) &&
        !/^(?:quoted-printable|charset|encoding|base64|b|utf-8)/.test(type),
    );
  const label = labels.get(property.group);
  return label ? [...types.filter((type) => type !== "other"), label] : types;
};

/** Returns an empty contact. */
const emptyContact = (): Contact => ({
  fullName: "",
  prefix: "",
  first: "",
  middle: "",
  last: "",
  suffix: "",
  nickname: "",
  organization: "",
  department: "",
  title: "",
  phones: [],
  emails: [],
  addresses: [],
  websites: [],
  birthday: "",
  note: "",
  groups: [],
});

/** Builds one contact from the lines between BEGIN:VCARD and END:VCARD. */
const buildContact = (properties: readonly Property[]): Contact => {
  const contact = emptyContact();
  // Apple puts custom labels on a separate line: item1.TEL:… and item1.X-ABLabel:Office.
  const labels = new Map<string, string>();
  for (const property of properties) {
    if (property.name === "X-ABLABEL" && property.group) {
      labels.set(
        property.group,
        unescapeText(decodedValue(property))
          .replace(/^_\$!<|>!\$_$/g, "")
          .toLowerCase(),
      );
    }
  }
  for (const property of properties) {
    const raw = decodedValue(property);
    const text = unescapeText(raw).trim();
    const parts = () =>
      // Split first: an encoded =3B is a semicolon in the text, not a separator.
      splitUnescaped(property.value, ";").map((part) =>
        unescapeText(decodedValue(property, part)).trim(),
      );
    switch (property.name) {
      case "FN":
        contact.fullName = text;
        break;
      case "N": {
        const [last = "", first = "", middle = "", prefix = "", suffix = ""] =
          parts();
        Object.assign(contact, { last, first, middle, prefix, suffix });
        break;
      }
      case "NICKNAME":
        contact.nickname = text;
        break;
      case "ORG": {
        const [organization = "", ...department] = parts();
        contact.organization = organization;
        contact.department = department.filter(Boolean).join(", ");
        break;
      }
      case "TITLE":
        contact.title = text;
        break;
      case "TEL":
        if (text)
          contact.phones.push({
            value: text.replace(/^tel:/i, ""),
            types: typesOf(property, labels),
          });
        break;
      case "EMAIL":
        if (text)
          contact.emails.push({
            value: text.replace(/^mailto:/i, ""),
            types: typesOf(property, labels),
          });
        break;
      case "URL":
        if (text)
          contact.websites.push({
            value: unescapeText(raw).trim(),
            types: typesOf(property, labels),
          });
        break;
      case "ADR": {
        const [
          poBox = "",
          extended = "",
          street = "",
          city = "",
          region = "",
          postcode = "",
          country = "",
        ] = parts();
        if (
          [poBox, extended, street, city, region, postcode, country].some(
            Boolean,
          )
        ) {
          contact.addresses.push({
            poBox,
            extended,
            street,
            city,
            region,
            postcode,
            country,
            types: typesOf(property, labels),
          });
        }
        break;
      }
      case "BDAY":
        contact.birthday = normaliseDate(text);
        // Apple writes a made-up year when a birthday has none, and names it in a parameter.
        if (
          contact.birthday.slice(0, 4) ===
          property.params.get("X-APPLE-OMIT-YEAR")?.[0]
        )
          contact.birthday = `--${contact.birthday.slice(5)}`;
        break;
      case "NOTE":
        contact.note = text;
        break;
      case "CATEGORIES":
        contact.groups.push(
          ...splitUnescaped(raw, ",")
            .map((part) => unescapeText(part).trim())
            .filter(Boolean),
        );
        break;
    }
  }
  if (!contact.fullName) {
    contact.fullName = [
      contact.prefix,
      contact.first,
      contact.middle,
      contact.last,
      contact.suffix,
    ]
      .filter(Boolean)
      .join(" ");
  }
  return contact;
};

/** Writes vCard dates such as 19900521 or --0521 as 1990-05-21 or --05-21; anything else is kept. */
export const normaliseDate = (text: string): string => {
  const compact = /^(\d{4}|--)(\d{2})(\d{2})(?:T.*)?$/.exec(text);
  if (compact)
    return `${compact[1]}-${compact[2]}-${compact[3]}`.replace("---", "--");
  const iso = /^(\d{4}-\d{2}-\d{2})(?:T.*)?$/.exec(text);
  return iso ? iso[1] : text;
};

/** Reads every contact in a .vcf file (vCard 2.1, 3.0 or 4.0). */
export const parseVcf = (text: string): Contact[] => {
  const contacts: Contact[] = [];
  let current: Property[] | null = null;
  let depth = 0;
  for (const line of unfold(text)) {
    const property = parseLine(line);
    if (!property) continue;
    if (property.name === "BEGIN" && /^vcard$/i.test(property.value.trim())) {
      depth += 1;
      if (depth === 1) current = [];
      continue;
    }
    if (property.name === "END" && /^vcard$/i.test(property.value.trim())) {
      depth -= 1;
      if (depth === 0 && current) {
        contacts.push(buildContact(current));
        current = null;
      }
      depth = Math.max(0, depth);
      continue;
    }
    if (depth === 1) current?.push(property);
  }
  return contacts;
};

/** Writes an address on one line, e.g. "12 MG Road, Bengaluru, Karnataka 560001, India". */
export const formatAddress = (address: Address): string =>
  [
    address.poBox && `PO Box ${address.poBox}`,
    address.extended,
    address.street.replace(/\s*\n\s*/g, ", "),
    address.city,
    [address.region, address.postcode].filter(Boolean).join(" "),
    address.country,
  ]
    .filter(Boolean)
    .join(", ");

export type CsvLayout = "simple" | "columns";

export type ContactTableOptions = {
  layout: CsvLayout;
  /** Leaves out columns that are empty for every contact. */
  dropEmpty: boolean;
};

/** Describes a typed value with its labels, e.g. "98450 12345 (cell)". */
const withTypes = (entry: Typed): string =>
  entry.types.length
    ? `${entry.value} (${entry.types.join(", ")})`
    : entry.value;

/**
 * Stops a spreadsheet from running text as a formula. A leading + or - is left alone in front of
 * a number, because international phone numbers start with one.
 */
export const guardCell = (text: string): string =>
  /^[=@\t\r＝＋－＠]/.test(text) ||
  /^[+-]\s*[^\s\d(.]/.test(text) ||
  /^[+-].*[|!*^=]/.test(text)
    ? `'${text}`
    : text;

/** Turns contacts into a table: one row each, with multiple numbers joined or in numbered columns. */
export const contactsToRows = (
  contacts: readonly Contact[],
  options: ContactTableOptions,
): string[][] => {
  const base: [string, (contact: Contact) => string][] = [
    ["Full name", (c) => c.fullName],
    ["Prefix", (c) => c.prefix],
    ["First name", (c) => c.first],
    ["Middle name", (c) => c.middle],
    ["Last name", (c) => c.last],
    ["Suffix", (c) => c.suffix],
    ["Nickname", (c) => c.nickname],
  ];
  const tail: [string, (contact: Contact) => string][] = [
    ["Organization", (c) => c.organization],
    ["Department", (c) => c.department],
    ["Title", (c) => c.title],
    ["Birthday", (c) => c.birthday],
    ["Notes", (c) => c.note],
    ["Groups", (c) => c.groups.join(", ")],
  ];

  let columns: [string, (contact: Contact) => string][];
  if (options.layout === "simple") {
    columns = [
      ...base,
      ["Phone", (c) => c.phones.map(withTypes).join("; ")],
      ["Email", (c) => c.emails.map(withTypes).join("; ")],
      ...tail,
      ["Address", (c) => c.addresses.map((a) => formatAddress(a)).join("; ")],
      ["Website", (c) => c.websites.map((w) => w.value).join("; ")],
    ];
  } else {
    /** Finds the most entries any contact has in a list. */
    const most = (list: (contact: Contact) => readonly unknown[]) =>
      contacts.reduce((max, contact) => Math.max(max, list(contact).length), 0);
    /** Makes "Phone 1", "Phone 1 type", "Phone 2"… columns. */
    const numbered = (
      label: string,
      list: (contact: Contact) => readonly Typed[],
    ) =>
      Array.from(
        { length: most(list) },
        (_, index): [string, (contact: Contact) => string][] => [
          [`${label} ${index + 1}`, (c) => list(c)[index]?.value ?? ""],
          [
            `${label} ${index + 1} type`,
            (c) => list(c)[index]?.types.join(", ") ?? "",
          ],
        ],
      ).flat();
    const addressColumns = Array.from(
      { length: most((c) => c.addresses) },
      (_, index): [string, (contact: Contact) => string][] => {
        const n = index + 1;
        /** Picks a part of this contact's nth address. */
        const part = (key: keyof Omit<Address, "types">) => (c: Contact) =>
          c.addresses[index]?.[key] ?? "";
        return [
          [
            `Address ${n} type`,
            (c) => c.addresses[index]?.types.join(", ") ?? "",
          ],
          [
            `Address ${n} street`,
            (c) =>
              [
                part("poBox")(c) && `PO Box ${part("poBox")(c)}`,
                part("extended")(c),
                part("street")(c),
              ]
                .filter(Boolean)
                .join(", "),
          ],
          [`Address ${n} city`, part("city")],
          [`Address ${n} region`, part("region")],
          [`Address ${n} postcode`, part("postcode")],
          [`Address ${n} country`, part("country")],
        ];
      },
    ).flat();
    columns = [
      ...base,
      ...numbered("Phone", (c) => c.phones),
      ...numbered("Email", (c) => c.emails),
      ...tail,
      ...addressColumns,
      ...numbered("Website", (c) => c.websites),
    ];
  }

  let rows = [
    columns.map(([header]) => header),
    ...contacts.map((contact) =>
      columns.map(([, read]) => guardCell(read(contact))),
    ),
  ];
  if (options.dropEmpty && contacts.length) {
    const keep = columns.map((_, index) =>
      rows.slice(1).some((row) => row[index] !== ""),
    );
    rows = rows.map((row) => row.filter((_, index) => keep[index]));
  }
  return rows;
};
