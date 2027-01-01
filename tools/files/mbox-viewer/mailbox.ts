import { addressParser, decodeWords } from "postal-mime";

import { explainProblem, Problem } from "../_kit/problems";
import { uniquePaths } from "../_kit/safe-path";
import type { Failure, MadeFile, PlacedFile, Report } from "../_kit/types";
import { makeZip } from "../_kit/zip-write";
import { decodeText } from "../_mail/codepages";
import { mailStem, sortAttachments, toPlaced } from "../_mail/list";
import { splitHeaders } from "../_mail/mapi";
import { readMail } from "../_mail/read-mail";
import type { Mail } from "../_mail/types";
import { isSeparator, type MboxRow } from "./logic";

/** The rest of a header line of a file shown in the text, with a name that isn't that of a picture. */
const INLINE_FILE =
  /^isposition: inline;(?:[^\r\n]|\r?\n[ \t])*filename\*?\d*\*?=(?![^\r\n;]*\.(?:png|jpe?g|gif|webp|bmp|svg)\b)/i;

/** Bytes that are searched at once. */
const WINDOW = 8_000_000;
/** Bytes read beyond a window, so that a line at its end can be judged. */
const BEYOND = 4096;
/** Most bytes of headers that are read for the list. */
const HEADERS = 262_144;

/** Reads bytes so that each becomes one character, which keeps places in the text and the file the same. */
const toPlain = (bytes: Uint8Array): string =>
  new TextDecoder("windows-1252").decode(bytes);

/** Finds every place of a text. */
const placesOf = (text: string, wanted: string, until: number): number[] => {
  const places: number[] = [];
  for (
    let at = text.indexOf(wanted);
    at >= 0 && at < until;
    at = text.indexOf(wanted, at + 1)
  )
    places.push(at);
  return places;
};

/** Cuts the headers of a message off its text. */
const headersOf = (bytes: Uint8Array): string => {
  const text = toPlain(bytes);
  const end = /\r?\n\r?\n/.exec(text)?.index ?? text.length;
  return decodeText(bytes.subarray(0, end), 1252);
};

/** Decodes a header, which may be damaged. */
const readable = (value: string): string => {
  try {
    return decodeWords(value).replace(/\s+/g, " ").trim();
  } catch {
    return value;
  }
};

/** Reads what the list shows about a message. */
const readRow = (
  headers: string,
): Pick<MboxRow, "subject" | "from" | "address" | "to" | "date" | "labels"> => {
  const found = new Map<string, string>();
  for (const { name, value } of splitHeaders(headers))
    if (!found.has(name.toLowerCase())) found.set(name.toLowerCase(), value);
  /** Lists the people of a header. */
  const people = (name: string) =>
    addressParser(found.get(name) ?? "", { flatten: true });
  const sender = people("from")[0];
  const date = Date.parse(found.get("date") ?? "");
  return {
    subject: readable(found.get("subject") ?? ""),
    from: readable(sender?.name || sender?.address || ""),
    address: sender?.address ?? "",
    to: people("to")
      .map(({ name, address }) => readable(name || address || ""))
      .join(", ")
      .slice(0, 300),
    date: Number.isNaN(date) ? undefined : date,
    labels: readable(found.get("x-gmail-labels") ?? "")
      .split(",")
      .map((label) => label.replace(/^"|"$/g, "").trim())
      .filter(Boolean),
  };
};

/** Lists the messages of a mailbox without keeping more than a small part of it in memory. */
export const openMbox = async (
  { file }: { file: File },
  report?: Report,
): Promise<{ rows: MboxRow[] }> => {
  const start = await file.slice(0, BEYOND).text();
  if (start.startsWith("PK"))
    throw new Problem(
      "This is a ZIP file, as Google Takeout makes them. Unpack it with the ZIP Extractor first, then open the .mbox file in it.",
    );
  if (start.startsWith("!BDN"))
    throw new Problem(
      "This is an Outlook mailbox (PST or OST), which is a different format and can't be opened here.",
    );
  if (!isSeparator(start.replace(/^\ufeff?\s*/, "")))
    throw new Problem(
      "This isn't a mailbox in MBOX format. For a single email, use the EML Viewer.",
    );

  const rows: MboxRow[] = [];
  /** Finishes the message before this place. */
  const close = (end: number) => {
    const last = rows.at(-1);
    if (last) last.end = Math.max(last.start, end);
  };
  // Each window begins one byte early, so that a line break before it is seen.
  for (let base = 0; base < file.size; base += WINDOW) {
    const from = Math.max(0, base - 1);
    const bytes = new Uint8Array(
      await file.slice(from, base + WINDOW + BEYOND).arrayBuffer(),
    );
    const text = toPlain(bytes);
    const until = base + WINDOW - 1 - from;
    const places = placesOf(text, "\nFrom ", until).map((at) => at + 1);
    if (!base) places.unshift(text.indexOf("From "));
    const separators = places.filter((at) =>
      isSeparator(text.slice(at, at + 2000)),
    );
    // Marks between two separators belong to the message that the first one begins.
    const marks = [
      ...placesOf(text, "isposition: attachment", until).map(
        (at) => [at, "file"] as const,
      ),
      // Files that are shown in the text count too, unless they are pictures.
      ...placesOf(text, "isposition: inline", until)
        .filter((at) => INLINE_FILE.test(text.slice(at, at + 600)))
        .map((at) => [at, "file"] as const),
      ...placesOf(text, ">From ", until)
        .filter((at) => /(^|\n)>*$/.test(text.slice(Math.max(0, at - 20), at)))
        .map((at) => [at, "quoted"] as const),
    ].sort((a, b) => a[0] - b[0]);
    let next = 0;
    /** Notes the marks up to a place. */
    const noteUntil = (place: number) => {
      for (; next < marks.length && marks[next][0] < place; next += 1) {
        const row = rows.at(-1);
        if (row && marks[next][1] === "file") row.attachments += 1;
        else if (row) row.quoted = true;
      }
    };
    for (const at of separators) {
      noteUntil(at);
      close(from + at);
      const line = text.indexOf("\n", at) + 1;
      let head = bytes.subarray(line, line + HEADERS);
      // Headers that go beyond the window are read again as a whole.
      if (
        line + HEADERS > bytes.length &&
        !/\n\r?\n/.test(text.slice(line)) &&
        from + bytes.length < file.size
      )
        head = new Uint8Array(
          await file.slice(from + line, from + line + HEADERS).arrayBuffer(),
        );
      rows.push({
        id: rows.length,
        start: from + line,
        end: file.size,
        attachments: 0,
        quoted: false,
        ...readRow(headersOf(head)),
      });
    }
    noteUntil(Infinity);
    report?.(Math.min(base + WINDOW, file.size), file.size);
  }
  return { rows };
};

/** Takes one message out of a mailbox, as it was before it went in. */
export const messageOf = async (
  file: File,
  { start, end, quoted }: Pick<MboxRow, "start" | "end" | "quoted">,
): Promise<Blob> => {
  const part = file.slice(start, end);
  if (!quoted) return part;
  const bytes = new Uint8Array(await part.arrayBuffer());
  const text = toPlain(bytes);
  const parts: BlobPart[] = [];
  let done = 0;
  for (const { index } of text.matchAll(/^>(?=>*From )/gm)) {
    parts.push(bytes.subarray(done, index));
    done = index + 1;
  }
  parts.push(bytes.subarray(done));
  return new Blob(parts);
};

/** Opens one message of a mailbox. */
export const readMboxMail = async ({
  file,
  row,
}: {
  file: File;
  row: MboxRow;
}): Promise<Mail> =>
  readMail({
    file: await messageOf(file, row),
    name: `${mailStem(row.subject, row.date)}.eml`,
  });

/** Saves messages as .eml files, or only the files that are attached to them, in a ZIP. */
export const exportMbox = async (
  {
    file,
    rows,
    what,
    name,
  }: {
    file: File;
    rows: readonly MboxRow[];
    what: "messages" | "attachments";
    name: string;
  },
  report?: Report,
): Promise<{ made?: MadeFile; count: number; failed: Failure[] }> => {
  const stems = uniquePaths(
    rows.map(({ subject, date }) => mailStem(subject, date)),
  );
  const files: PlacedFile[] = [];
  const failed: Failure[] = [];
  for (const [index, row] of rows.entries()) {
    try {
      const data = await messageOf(file, row);
      const stem = stems[index];
      if (what === "messages")
        files.push({
          path: `${stem}.eml`,
          file: new File([data], `${stem}.eml`, { lastModified: row.date }),
        });
      else {
        const mail = await readMail({ file: data, name: stem });
        for (const one of toPlaced(sortAttachments(mail).files, row.date))
          files.push({ path: `${stem}/${one.path}`, file: one.file });
      }
    } catch (problem) {
      failed.push({
        name: row.subject || "No subject",
        reason: explainProblem(problem),
      });
    }
    report?.(index + 1, rows.length * 2);
  }
  if (!files.length) return { count: 0, failed };
  const made = await makeZip(
    { files, name, compress: what === "messages" },
    (done, total) =>
      report?.(rows.length * (1 + done / Math.max(1, total)), rows.length * 2),
  );
  return { made, count: files.length, failed };
};
