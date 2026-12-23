/** What is known about a message before it is opened. */
export type MboxRow = {
  id: number;
  /** Where the message begins, after its "From " line, and where it ends. */
  start: number;
  end: number;
  subject: string;
  from: string;
  address: string;
  to: string;
  date?: number;
  labels: string[];
  attachments: number;
  /** Whether lines that begin with "From" carry a mark that has to go. */
  quoted: boolean;
};

export type MboxFilter = {
  search: string;
  label: string;
  year: string;
  attachments: boolean;
};

export const NO_FILTER: MboxFilter = {
  search: "",
  label: "",
  year: "",
  attachments: false,
};

/**
 * Tells whether text begins with the line between two messages. A sentence can begin with "From "
 * too, so the line has to hold a time and a year, and a header has to follow.
 */
export const isSeparator = (text: string): boolean => {
  const match = /^From ([^\r\n]*)\r?\n([^\r\n]*)/.exec(text);
  if (!match) return false;
  return (
    /\d{1,2}:\d{2}/.test(match[1]) &&
    /\b(19|20)\d{2}\b/.test(match[1]) &&
    /^(>?From |[!-9;-~]+[ \t]*:)/.test(match[2])
  );
};

/** Finds the messages that fit, newest first or the other way round. */
export const filterRows = (
  rows: readonly MboxRow[],
  { search, label, year, attachments }: MboxFilter,
  oldestFirst: boolean,
): MboxRow[] => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return rows
    .filter((row) => {
      if (attachments && !row.attachments) return false;
      if (label && !row.labels.includes(label)) return false;
      if (year && yearOf(row) !== year) return false;
      if (!words.length) return true;
      const text =
        `${row.subject} ${row.from} ${row.address} ${row.to}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => {
      const order = (a.date ?? 0) - (b.date ?? 0) || a.id - b.id;
      return oldestFirst ? order : -order;
    });
};

/** Gives the year of a message, or nothing when its date is unknown. */
const yearOf = ({ date }: MboxRow): string =>
  date === undefined ? "" : String(new Date(date).getFullYear());

/** Collects the labels and years that a mailbox has. */
export const choicesOf = (
  rows: readonly MboxRow[],
): { labels: string[]; years: string[] } => ({
  labels: [...new Set(rows.flatMap(({ labels }) => labels))].sort((a, b) =>
    a.localeCompare(b),
  ),
  years: [...new Set(rows.map(yearOf).filter(Boolean))].sort().reverse(),
});

/** Turns messages into rows for a spreadsheet. */
export const toRows = (rows: readonly MboxRow[]): string[][] => [
  [
    "Date",
    "From",
    "Address",
    "To",
    "Subject",
    "Labels",
    "Attachments",
    "Bytes",
  ],
  ...rows.map((row) => [
    row.date === undefined
      ? ""
      : new Date(row.date).toLocaleString("sv-SE").slice(0, 16),
    row.from,
    row.address,
    row.to,
    row.subject,
    row.labels.join(", "),
    String(row.attachments),
    String(row.end - row.start),
  ]),
];
