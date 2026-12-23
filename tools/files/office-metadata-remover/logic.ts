import type { OfficeKind } from "../_kit/office";

/** What an Office file tells about people and its history. */
export type OfficeReport = {
  name: string;
  kind: OfficeKind;
  /** Properties such as the author, with their values. */
  details: { label: string; value: string }[];
  comments: { count: number; people: string[] };
  /** Tracked changes, which only Word files have here. */
  changes: { count: number; people: string[] };
  /** Slides with speaker notes. */
  notes: number;
  /** Names of hidden slides or sheets. They stay as they are. */
  hidden: string[];
  /** Whether a Word file has text that is formatted as hidden. */
  hiddenText: boolean;
  pictures: { withDetails: number; withPlace: number };
  /** Addresses of other files that it takes data from. */
  links: string[];
  /** Data that SharePoint or add-ins stored in it. */
  extraData: boolean;
  /** A label that an organisation set, which stays. */
  label: boolean;
  signed: boolean;
};

export type Treatment = "remove" | "nameless" | "keep";

export type CleanOptions = {
  /** Comments: take out, keep without names (Word only, others lose them), or leave. */
  comments: Treatment;
  /** Tracked changes: accept, keep without names, or leave. */
  changes: "accept" | "nameless" | "keep";
  notes: boolean;
  pictures: boolean;
};

/** Tells whether a report has something that can be taken out. */
export const hasTraces = ({
  details,
  comments,
  changes,
  notes,
  pictures,
}: OfficeReport): boolean =>
  details.length + comments.count + changes.count + notes > 0 ||
  pictures.withDetails > 0;

/** Lists names in a sentence, shortened when there are many. */
export const listPeople = (people: readonly string[]): string =>
  people.length > 4
    ? `${people.slice(0, 3).join(", ")} and ${people.length - 3} more`
    : people.join(", ");

/** Writes a moment such as "2026-11-02T09:15:00Z" for people, and leaves other text alone. */
export const readableDate = (text: string): string => {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(text)) return text;
  const time = Date.parse(text);
  return Number.isNaN(time)
    ? text
    : new Date(time).toLocaleString("en-GB", {
        dateStyle: "long",
        timeStyle: "short",
      });
};
