export type Fact = { label: string; value: string };
export type Section = { title: string; facts: Fact[] };

export type NoteKind =
  "place" | "people" | "time" | "device" | "hidden" | "text" | "locked";
/** Something in a file that a person may want to know before passing it on. */
export type Note = { kind: NoteKind; title: string; detail: string };

/** Another tool that goes on from here. */
export type Next = { slug: string; name: string; reason: string };

export type Place = { latitude: number; longitude: number };

/** Everything that a file says about itself. */
export type Details = {
  name: string;
  /** What the content is, in plain words. */
  type: string;
  notes: Note[];
  sections: Section[];
  place?: Place;
  /** A cover picture as a data: address. */
  cover?: string;
  next: Next[];
};

/** What the reader of one kind of file adds. */
export type Found = Partial<Omit<Details, "name">>;

/** Gives a fact only when there is something to say. */
export const fact = (
  label: string,
  value: string | number | undefined | null,
): Fact[] => {
  const text = String(value ?? "")
    .replaceAll("\0", "")
    .trim();
  return text ? [{ label, value: text }] : [];
};

/** Gives a section only when it has facts. */
export const section = (title: string, facts: Fact[]): Section[] =>
  facts.length ? [{ title, facts }] : [];

/** Writes a moment for people, in the time zone of this device. */
export const momentText = (time: number | Date | undefined): string => {
  const date = new Date(time ?? NaN);
  // Programs that don't know the date write the beginning of their calendar.
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 1971) return "";
  return date.toLocaleString("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
  });
};

/** Writes a length of time, such as "3:07 minutes" or "1:02:45 hours". */
export const durationText = (seconds: number | undefined): string => {
  if (!seconds || !Number.isFinite(seconds)) return "";
  if (seconds < 10) {
    const short = Number(seconds.toFixed(1));
    return `${short} ${short === 1 ? "second" : "seconds"}`;
  }
  const whole = Math.round(seconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const rest = String(whole % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${rest} hours`
    : `${minutes}:${rest} minutes`;
};

/** Writes a data rate. */
export const rateText = (bits: number | undefined): string => {
  if (!bits || !Number.isFinite(bits)) return "";
  return bits >= 1_000_000
    ? `${Number((bits / 1_000_000).toFixed(1))} Mbit/s`
    : `${Math.round(bits / 1000)} kbit/s`;
};

/** Lists different names once each. */
export const distinct = (names: readonly (string | undefined)[]): string[] => [
  ...new Set(names.flatMap((name) => (name?.trim() ? [name.trim()] : []))),
];

/** Writes all details of a file as plain text. */
export const toText = ({ name, notes, sections }: Details): string =>
  [
    name,
    ...notes.map(({ title, detail }) => `${title}: ${detail}`),
    ...sections.flatMap(({ title, facts }) => [
      "",
      title,
      ...facts.map(({ label, value }) => `${label}: ${value}`),
    ]),
  ].join("\n");

/** Makes a table with a row for each file and a column for each detail that comes up. */
export const toTable = (all: readonly Details[]): string[][] => {
  // The same label can stand for different things, such as the format of the sound and of the picture.
  const columns = new Map<string, { title: string; label: string }>();
  const rows = all.map(({ name, sections }) => {
    const row = new Map<string, string>();
    for (const { title, facts } of sections)
      for (const { label, value } of facts) {
        const key = `${title}\n${label}`;
        columns.set(key, { title, label });
        const before = row.get(key);
        row.set(key, before ? `${before}; ${value}` : value);
      }
    return [name, row] as const;
  });
  const labels = [...columns.values()].map(({ label }) => label);
  return [
    [
      "File",
      ...Array.from(columns.values(), ({ title, label }) =>
        labels.indexOf(label) === labels.lastIndexOf(label)
          ? label
          : `${title}: ${label}`,
      ),
    ],
    ...rows.map(([name, row]) => [
      name,
      ...Array.from(columns.keys(), (key) => row.get(key) ?? ""),
    ]),
  ];
};
