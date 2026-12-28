import { parseDay, type DayNumber } from "@/lib/dates";
import { parseDateLoose } from "@/tools/data/_table/dates";

import { readPaise, type FieldSpec, type Sheet } from "../_match/columns";
import type { LaidOut } from "../_match/use-side";

/**
 * Columns looked for in both files. No official list of the GSTR-2B Excel headings was found, so
 * these cover the wording of the portal's screens and of common accounting software, and visitors
 * can correct the choice.
 */
export const GST_FIELDS: readonly FieldSpec[] = [
  {
    id: "gstin",
    label: "Supplier's GSTIN",
    patterns: [
      /supplier.*gstin|gstin.*(supplier|party|vendor)/,
      /gstin|gst (no|num|reg)/,
    ],
  },
  {
    id: "number",
    label: "Invoice number",
    patterns: [
      /supplier.*(inv|bill|ref).*(no|num)/,
      /(invoice|inv|bill|note|document|doc)\b.*(no\b|num|#)/,
      /(voucher|vch|ref).*(no\b|num)/,
    ],
  },
  {
    id: "date",
    label: "Invoice date",
    patterns: [
      /supplier.*(inv|bill).*date/,
      /(invoice|inv|bill|note|document|doc)\b.*date/,
      /^date$|(voucher|vch|posting) date/,
      /date/,
    ],
  },
  {
    id: "taxable",
    label: "Taxable value",
    patterns: [/taxable/, /assessable|net (value|amount)|basic (value|amount)/],
  },
  {
    id: "igst",
    label: "IGST",
    patterns: [/^(?!.*(\brate\b|%)).*(igst|integrated)/],
  },
  {
    id: "cgst",
    label: "CGST",
    patterns: [/^(?!.*(\brate\b|%)).*(cgst|central)/],
  },
  {
    id: "sgst",
    label: "SGST or UTGST",
    patterns: [/^(?!.*(\brate\b|%)).*(sgst|utgst|state.*tax|ut tax)/],
  },
  { id: "cess", label: "Cess", patterns: [/^(?!.*(\brate\b|%)).*cess/] },
  {
    id: "type",
    label: "Credit or debit note",
    patterns: [
      /note type|(document|doc|voucher|vch) type/,
      /invoice type|^type$/,
    ],
  },
  {
    id: "credit",
    label: "ITC available",
    patterns: [/itc avail/, /eligib|itc/],
  },
  {
    id: "name",
    label: "Supplier's name",
    patterns: [/trade|legal/, /supplier|vendor|party|particulars|name/],
  },
];

/** Fields without which nothing can be matched. */
const NEEDED = ["gstin", "number"] as const;

export type GstDoc = {
  gstin: string;
  name: string;
  number: string;
  day?: DayNumber;
  /** Amounts in paise; credit notes are below zero. */
  taxable: number;
  igst: number;
  cgst: number;
  sgst: number;
  cess: number;
  /** All four taxes together. */
  tax: number;
  /** The portal says no credit is allowed. */
  blocked: boolean;
  /** A credit or debit note. */
  isNote: boolean;
  /** Tax and taxable value with repeated identical lines counted once, when there are any. */
  once?: { tax: number; taxable: number };
};

export type GstList = {
  docs: GstDoc[];
  /** Rows with figures but no usable GSTIN, such as totals and unregistered suppliers. */
  skipped: number;
  /** What is missing to read the file. */
  missing?: string;
};

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]{3}$/;

/** Makes an invoice number easy to compare: capitals and digits only. */
export const plainNumber = (number: string): string =>
  number.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Finds the running number of an invoice, without the year, the prefix and leading zeros. */
export const coreNumber = (number: string): string => {
  const withoutYears = number
    // 2026-27, 26-27 and 26/27 are years only when the second follows the first.
    .replace(
      /(?<!\d)(?:20)?(\d\d)\s*[-/]\s*(?:20)?(\d\d)(?!\d)/g,
      (all, from: string, to: string) =>
        Number(to) === Number(from) + 1 ? " " : all,
    )
    // The same without a sign between them: 2627 or 202627.
    .replace(/(?<!\d)(?:20)?(2\d)(2\d)(?!\d)/g, (all, from, to) =>
      Number(to) === Number(from) + 1 ? " " : all,
    );
  const digits = withoutYears.match(/\d+/g) ?? number.match(/\d+/g);
  return digits?.at(-1)?.replace(/^0+/, "") ?? "";
};

/** Tells if two texts are equal but for one changed, missing or extra character. */
const almostEqual = (a: string, b: string): boolean => {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start += 1;
  const [restA, restB] = [a.slice(start), b.slice(start)];
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1)
  );
};

/** Tells if two different invoice numbers could be the same one typed in another way. */
export const similarNumbers = (a: string, b: string): boolean => {
  const [plainA, plainB] = [plainNumber(a), plainNumber(b)];
  const core = coreNumber(a);
  return (
    (core !== "" && core === coreNumber(b)) ||
    (Math.min(plainA.length, plainB.length) >= 4 && almostEqual(plainA, plainB))
  );
};

/** Reads the rows of one sheet. In the books both kinds of note stand for goods sent back until the portal says otherwise. */
const readRows = ({ sheet, layout }: LaidOut, side: "books" | "portal") => {
  const { columns, firstRow } = layout;
  const isNotes = /cdn|(credit|debit).?note/i.test(sheet.name);
  const docs: GstDoc[] = [];
  let skipped = 0;
  for (const row of sheet.rows.slice(firstRow)) {
    /** Returns the cell of a field. */
    const cell = (id: string) => row[columns[id] ?? -1]?.trim() ?? "";
    const gstin = cell("gstin").toUpperCase().replace(/\s/g, "");
    const number = cell("number");
    const [taxable, igst, cgst, sgst, cess] = [
      "taxable",
      "igst",
      "cgst",
      "sgst",
      "cess",
    ].map((id) => readPaise(cell(id)) ?? 0);
    if (!GSTIN.test(gstin) || !plainNumber(number)) {
      if (taxable || igst || cgst || sgst) skipped += 1;
      continue;
    }
    const type = cell("type");
    const isNote = isNotes || /credit|debit|^[cd]n?$|return/i.test(type);
    const isCredit =
      isNote && (side === "books" || !/debit|^dn?$/i.test(type || sheet.name));
    /** Turns the amounts of a credit note below zero, once. */
    const signed = (value: number) => (isCredit ? 0 - Math.abs(value) : value);
    docs.push({
      gstin,
      name: cell("name"),
      number,
      day: parseDay(parseDateLoose(cell("date"))?.slice(0, 10) ?? ""),
      taxable: signed(taxable),
      igst: signed(igst),
      cgst: signed(cgst),
      sgst: signed(sgst),
      cess: signed(cess),
      tax: signed(igst) + signed(cgst) + signed(sgst) + signed(cess),
      blocked: /^n(o|ot .*)?$/i.test(cell("credit")),
      isNote,
    });
  }
  return { docs, skipped };
};

/** Joins the lines of one invoice, which registers often split by tax rate. */
const joinLines = (docs: readonly GstDoc[]): GstDoc[] => {
  const groups = new Map<string, GstDoc[]>();
  for (const doc of docs) {
    const key = `${doc.gstin}|${plainNumber(doc.number)}|${doc.tax < 0 || doc.taxable < 0}`;
    const group = groups.get(key);
    if (group) group.push(doc);
    else groups.set(key, [doc]);
  }
  return [...groups.values()].map((lines) => {
    const [first] = lines;
    if (lines.length === 1) return first;
    /** Adds up one amount over some lines. */
    const sum = (
      list: readonly GstDoc[],
      id: "taxable" | "igst" | "cgst" | "sgst" | "cess" | "tax",
    ) => list.reduce((total, line) => total + line[id], 0);
    const distinct = [
      ...new Map(
        lines.map((line) => [
          [line.taxable, line.igst, line.cgst, line.sgst, line.cess].join(),
          line,
        ]),
      ).values(),
    ];
    return {
      ...first,
      taxable: sum(lines, "taxable"),
      igst: sum(lines, "igst"),
      cgst: sum(lines, "cgst"),
      sgst: sum(lines, "sgst"),
      cess: sum(lines, "cess"),
      tax: sum(lines, "tax"),
      blocked: lines.some(({ blocked }) => blocked),
      ...(distinct.length < lines.length && {
        once: { tax: sum(distinct, "tax"), taxable: sum(distinct, "taxable") },
      }),
    };
  });
};

/** Reads the invoices of one side. */
export const readDocs = (
  used: readonly LaidOut[],
  side: "books" | "portal",
): GstList => {
  if (!used.length) return { docs: [], skipped: 0 };
  const { columns } = used[0].layout;
  /** Tells if a field has a column. */
  const has = (id: string) => (columns[id] ?? -1) >= 0;
  const lacking = GST_FIELDS.filter(
    ({ id }) => NEEDED.some((needed) => needed === id) && !has(id),
  ).map(({ label }) => label);
  if (!["igst", "cgst", "sgst", "taxable"].some(has))
    lacking.push("Tax amounts");
  if (lacking.length)
    return {
      docs: [],
      skipped: 0,
      missing: `Choose the column for: ${lacking.join(", ")}`,
    };
  const parts = used.map((part) => readRows(part, side));
  const docs = joinLines(parts.flatMap((part) => part.docs));
  return {
    docs,
    skipped: parts.reduce((sum, { skipped }) => sum + skipped, 0),
    ...(!docs.length && {
      missing: "No row has a valid GSTIN. Check the columns below",
    }),
  };
};

/** Picks the invoices and the credit and debit notes in a file from the portal. */
export const choosePortalSheets = (sheets: readonly Sheet[]): Sheet[] =>
  sheets.filter(({ name }) =>
    /^b2b(cdnr)?$/.test(name.toLowerCase().replace(/[^a-z0-9]/g, "")),
  );

/** Reads the JSON file of GSTR-2B into the same shape as the Excel file. */
export const readPortalJson = (text: string): Sheet[] => {
  type Json = Record<string, unknown>;
  /** Returns a list when there is one. */
  const list = (value: unknown): Json[] =>
    Array.isArray(value) ? (value as Json[]) : [];
  const outer = JSON.parse(text) as Json;
  // Some tools wrap the file once more in "data".
  let inner = outer;
  while (!inner.docdata && inner.data && typeof inner.data === "object")
    inner = inner.data as Json;
  const docs = (inner.docdata ?? {}) as Json;
  const headers = [
    "GSTIN of supplier",
    "Trade/Legal name",
    "Document number",
    "Document date",
    "Taxable value",
    "Integrated tax",
    "Central tax",
    "State tax",
    "Cess",
    "Note type",
    "ITC availability",
  ];
  /** Writes the documents of all suppliers in one section. */
  const rowsOf = (section: string, inside: string, numberKey: string) =>
    list(docs[section]).flatMap((supplier) =>
      list(supplier[inside]).map((doc) => {
        const items = list(doc.items);
        /** Takes a total from the document, or adds it up from its lines. */
        const amount = (key: string) =>
          String(
            doc[key] ??
              items.reduce((sum, item) => sum + Number(item[key] ?? 0), 0),
          );
        return [
          supplier.ctin,
          supplier.trdnm,
          doc[numberKey],
          doc.dt,
          amount("txval"),
          amount("igst"),
          amount("cgst"),
          amount("sgst"),
          amount("cess"),
          section === "cdnr" ? doc.typ : "",
          doc.itcavl,
        ].map((cell) => String(cell ?? ""));
      }),
    );
  return [
    { name: "B2B", rows: rowsOf("b2b", "inv", "inum") },
    { name: "B2B-CDNR", rows: rowsOf("cdnr", "nt", "ntnum") },
  ]
    .filter(({ rows }) => rows.length > 0)
    .map(({ name, rows }) => ({ name, rows: [headers, ...rows] }));
};

export type Status =
  "matched" | "amount" | "check" | "books-only" | "portal-only";

export type Pair = {
  status: Status;
  books?: GstDoc;
  portal?: GstDoc;
  why: string;
};

/** Turns the amounts of a note around. */
const flip = (doc: GstDoc): GstDoc => ({
  ...doc,
  taxable: -doc.taxable,
  igst: -doc.igst,
  cgst: -doc.cgst,
  sgst: -doc.sgst,
  cess: -doc.cess,
  tax: -doc.tax,
});

/** Gives notes in the books the direction the supplier reported, when the same note is in the portal. */
const alignNotes = (
  books: readonly GstDoc[],
  portal: readonly GstDoc[],
): GstDoc[] => {
  const raising = new Set(
    portal
      .filter(({ isNote, tax, taxable }) => isNote && (tax || taxable) > 0)
      .map(({ gstin, number }) => `${gstin}|${plainNumber(number)}`),
  );
  return books.map((doc) =>
    doc.isNote &&
    (doc.tax || doc.taxable) < 0 &&
    raising.has(`${doc.gstin}|${plainNumber(doc.number)}`)
      ? flip(doc)
      : doc,
  );
};

/** Days between two dates that still speak for the same invoice. */
const NEAR_DAYS = 5;

/** Writes paise as rupees for a sentence. */
const rupees = (paise: number): string =>
  (Math.abs(paise) / 100).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

/** Matches the purchase register with GSTR-2B. The tolerance is in paise. */
export const matchDocs = (
  typedBooks: readonly GstDoc[],
  portal: readonly GstDoc[],
  tolerance: number,
): Pair[] => {
  const books = alignNotes(typedBooks, portal);
  const pairs: Pair[] = [];
  const openBooks = new Set(books);
  const openPortal = new Set(portal);
  /** Tells if two amounts are equal within the tolerance. */
  const near = (a: number, b: number) => Math.abs(a - b) <= tolerance;
  /** Tells if tax and taxable value agree; a file without taxable values is judged by tax. */
  const sameAmounts = (
    a: { tax: number; taxable: number },
    b: { tax: number; taxable: number },
  ) =>
    near(a.tax, b.tax) &&
    (!a.taxable || !b.taxable || near(a.taxable, b.taxable));
  /** Settles a pair. */
  const settle = (
    status: Status,
    own: GstDoc,
    theirs: GstDoc,
    why: readonly (string | false | undefined)[],
  ) => {
    openBooks.delete(own);
    openPortal.delete(theirs);
    pairs.push({
      status,
      books: own,
      portal: theirs,
      why: [...why, theirs.blocked && "The portal allows no credit"]
        .filter(Boolean)
        .join(". "),
    });
  };
  /** Groups the open documents of the portal. */
  const index = (keyOf: (doc: GstDoc) => string) => {
    const groups = new Map<string, GstDoc[]>();
    for (const doc of openPortal) {
      const key = keyOf(doc);
      groups.set(key, [...(groups.get(key) ?? []), doc]);
    }
    return groups;
  };
  /** Says how the dates differ. */
  const dates = (a: GstDoc, b: GstDoc) =>
    a.day !== undefined &&
    b.day !== undefined &&
    a.day !== b.day &&
    "Dates differ";

  // The same supplier and number.
  const byNumber = index((doc) => `${doc.gstin}|${plainNumber(doc.number)}`);
  for (const own of books) {
    const theirs = byNumber
      .get(`${own.gstin}|${plainNumber(own.number)}`)
      ?.find((doc) => openPortal.has(doc) && doc.tax < 0 === own.tax < 0);
    if (!theirs) continue;
    const heads = (["igst", "cgst", "sgst", "cess"] as const).every((id) =>
      near(own[id], theirs[id]),
    );
    if (sameAmounts(own, theirs))
      settle(heads ? "matched" : "amount", own, theirs, [
        !heads &&
          "Same total, but IGST and CGST/SGST are swapped or split differently",
        dates(own, theirs),
      ]);
    else if (own.once && sameAmounts(own.once, theirs))
      settle("amount", own, theirs, ["Entered twice in your books"]);
    else
      settle("amount", own, theirs, [
        !near(own.tax, theirs.tax)
          ? `Tax is ₹${rupees(own.tax - theirs.tax)} ${own.tax > theirs.tax ? "more" : "less"} in your books`
          : `Taxable value differs by ₹${rupees(own.taxable - theirs.taxable)}`,
        dates(own, theirs),
      ]);
  }

  // The same supplier and amounts, but another number; the nearer number and date win.
  const bySupplier = index((doc) => doc.gstin);
  for (const own of [...openBooks]) {
    const same = (bySupplier.get(own.gstin) ?? []).filter(
      (doc) => openPortal.has(doc) && sameAmounts(own, doc),
    );
    const typed = same.find((doc) => similarNumbers(own.number, doc.number));
    const dated = same.find(
      (doc) =>
        own.day !== undefined &&
        doc.day !== undefined &&
        Math.abs(own.day - doc.day) <= NEAR_DAYS,
    );
    if (typed) settle("check", own, typed, ["Number is written differently"]);
    else if (dated)
      settle("check", own, dated, [
        "Same amounts and nearly the same date, but another number",
      ]);
  }

  // Another registration of the same supplier: the PAN inside the GSTIN is the same.
  const byPan = index((doc) => doc.gstin.slice(2, 12));
  for (const own of [...openBooks]) {
    const theirs = (byPan.get(own.gstin.slice(2, 12)) ?? []).find(
      (doc) =>
        openPortal.has(doc) &&
        doc.gstin !== own.gstin &&
        sameAmounts(own, doc) &&
        similarNumbers(own.number, doc.number),
    );
    if (theirs)
      settle("check", own, theirs, [
        "Billed from another GSTIN of the same supplier",
      ]);
  }

  for (const own of openBooks)
    pairs.push({ status: "books-only", books: own, why: "Not in GSTR-2B" });
  for (const theirs of openPortal)
    pairs.push({
      status: "portal-only",
      portal: theirs,
      why: theirs.blocked
        ? "Not in your books. The portal allows no credit"
        : "Not in your books",
    });
  return pairs;
};

/** Lists the suppliers whose invoices are missing in GSTR-2B, the largest tax first. */
export const missingBySupplier = (pairs: readonly Pair[]) => {
  const suppliers = new Map<
    string,
    { gstin: string; name: string; tax: number; docs: GstDoc[] }
  >();
  for (const { status, books } of pairs) {
    if (status !== "books-only" || !books) continue;
    const entry = suppliers.get(books.gstin) ?? {
      gstin: books.gstin,
      name: books.name,
      tax: 0,
      docs: [],
    };
    entry.tax += books.tax;
    entry.docs.push(books);
    suppliers.set(books.gstin, entry);
  }
  return [...suppliers.values()].toSorted((a, b) => b.tax - a.tax);
};
