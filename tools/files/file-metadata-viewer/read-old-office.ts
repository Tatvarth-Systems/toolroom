import { decodeText } from "../_mail/codepages";
import { openCompound } from "../_mail/compound";
import { distinct, fact, momentText, section, type Found } from "./logic";

type Property = string | number | Date;

/** Milliseconds from 1601, where Windows starts to count, to 1970. */
const EPOCH = 11_644_473_600_000;

/** Reads a set of properties as Office wrote them before 2007. */
export const readPropertySet = (
  bytes: Uint8Array | undefined,
): Map<number, Property> => {
  const found = new Map<number, Property>();
  if (!bytes || bytes.length < 56) return found;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const start = view.getUint32(44, true);
  if (start + 8 > bytes.length) return found;
  const places: { id: number; at: number }[] = [];
  const count = Math.min(view.getUint32(start + 4, true), 200);
  for (let index = 0; index < count; index += 1) {
    const entry = start + 8 + index * 8;
    if (entry + 8 > bytes.length) break;
    const at = start + view.getUint32(entry + 4, true);
    if (at + 8 <= bytes.length)
      places.push({ id: view.getUint32(entry, true), at });
  }
  const pageAt = places.find(({ id }) => id === 1)?.at;
  const page = pageAt === undefined ? 1252 : view.getUint16(pageAt + 4, true);
  /** Reads text up to its end mark. */
  const text = (at: number, size: number, encoding: number) =>
    decodeText(bytes.subarray(at, at + size), encoding).replace(/\0[^]*$/, "");
  for (const { id, at } of places) {
    const type = view.getUint16(at, true);
    const length = view.getUint32(at + 4, true);
    if (type === 2) found.set(id, view.getInt16(at + 4, true));
    if (type === 3) found.set(id, view.getInt32(at + 4, true));
    if (type === 30) found.set(id, text(at + 8, length, page));
    if (type === 31) found.set(id, text(at + 8, length * 2, 1200));
    if (type === 64 && at + 12 <= bytes.length) {
      const ticks = Number(view.getBigUint64(at + 4, true));
      // The time spent on editing is stored like a date, but it is a length.
      if (id === 10) found.set(id, Math.round(ticks / 600_000_000));
      else if (ticks) found.set(id, new Date(ticks / 10_000 - EPOCH));
    }
  }
  return found;
};

const KINDS: readonly [stream: string, type: string][] = [
  ["WORDDOCUMENT", "Word document (before 2007)"],
  ["WORKBOOK", "Excel workbook (before 2007)"],
  ["BOOK", "Excel workbook (before 2007)"],
  ["POWERPOINT DOCUMENT", "PowerPoint presentation (before 2007)"],
];

/** Reads the properties of a .doc, .xls or .ppt file, and tells other files in the same container apart. */
export const readOldOffice = async (file: Blob): Promise<Found> => {
  const { streams } = openCompound(new Uint8Array(await file.arrayBuffer()));
  if (streams.has("__PROPERTIES_VERSION1.0"))
    return {
      type: "Outlook message",
      next: [
        {
          slug: "msg-viewer",
          name: "MSG Viewer",
          reason: "shows the message, its people and its attachments",
        },
      ],
    };
  if (streams.has("ENCRYPTEDPACKAGE"))
    return {
      type: "Office document with a password",
      notes: [
        {
          kind: "locked",
          title: "Encrypted",
          detail:
            "Its details can only be read in Office, after opening it with the password.",
        },
      ],
    };
  const main = readPropertySet(streams.get("\x05SUMMARYINFORMATION")?.());
  const more = readPropertySet(
    streams.get("\x05DOCUMENTSUMMARYINFORMATION")?.(),
  );
  /** Writes a property, or nothing when it is empty or zero. */
  const show = (from: Map<number, Property>, id: number): string => {
    const value = from.get(id);
    return value instanceof Date ? momentText(value) : String(value || "");
  };
  const names = distinct([show(main, 4), show(main, 8), show(more, 15)]);
  return {
    type: KINDS.find(([stream]) => streams.has(stream))?.[1],
    notes: names.length
      ? [{ kind: "people", title: "Names", detail: names.join(", ") }]
      : [],
    sections: section("Document", [
      ...fact("Title", show(main, 2)),
      ...fact("Subject", show(main, 3)),
      ...fact("Author", show(main, 4)),
      ...fact("Last changed by", show(main, 8)),
      ...fact("Company", show(more, 15)),
      ...fact("Manager", show(more, 14)),
      ...fact("Created", show(main, 12)),
      ...fact("Last changed", show(main, 13)),
      ...fact("Last printed", show(main, 11)),
      ...fact("Times saved", show(main, 9)),
      ...fact("Minutes of editing", show(main, 10)),
      ...fact("Keywords", show(main, 5)),
      ...fact("Remarks", show(main, 6)),
      ...fact("Template", show(main, 7)),
      ...fact("Program", show(main, 18)),
      ...fact("Pages", show(main, 14)),
      ...fact("Words", show(main, 15)),
      ...fact("Characters", show(main, 16)),
    ]),
  };
};
