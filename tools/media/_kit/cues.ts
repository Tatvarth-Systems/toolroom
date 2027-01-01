/** One subtitle. Times are in seconds. In the text, only <i>, <b> and <u> are formatting; everything else is meant as it stands. */
export type Cue = { start: number; end: number; text: string };

export type CueFormat = "srt" | "vtt" | "sbv" | "ass" | "lrc";

/** What was read from a subtitle file. */
export type ReadCues = {
  format: CueFormat;
  cues: Cue[];
  /** Things that were left out, in plain words. */
  issues: string[];
};

/** Seconds that the last line of a song is shown, because its file names no end. */
const LAST_LINE = 5;

/** Finds the formatting that is kept. */
const TAGS = /<(\/?)([ibu])>/gi;

/** Reads a time such as 01:02:03,456 or 2:03.4. */
const readClock = (text: string): number | undefined => {
  const found = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,:](\d{1,3}))?$/.exec(
    text.trim(),
  );
  if (!found) return undefined;
  const [, hours = "0", minutes, seconds, part = ""] = found;
  return (
    Number(hours) * 3600 +
    Number(minutes) * 60 +
    Number(seconds) +
    (part ? Number(part) / 10 ** part.length : 0)
  );
};

/** Writes a time with hours. */
const writeClock = (seconds: number, places: 2 | 3, mark: string): string => {
  const unit = 10 ** places;
  const all = Math.round(Math.max(0, seconds) * unit);
  const whole = Math.floor(all / unit);
  /** Writes two digits. */
  const two = (value: number) => String(value).padStart(2, "0");
  return `${two(Math.floor(whole / 3600))}:${two(Math.floor((whole % 3600) / 60))}:${two(whole % 60)}${mark}${String(all % unit).padStart(places, "0")}`;
};

/** Takes out all tags but the ones that are kept. */
const cleanTags = (text: string): string =>
  text
    .replace(/<\/?(?:font|span|c|ruby|rt|lang|v)(?:[.\s][^>]*)?>/gi, "")
    .replace(
      TAGS,
      (_, end: string, name: string) => `<${end}${name.toLowerCase()}>`,
    );

/** Takes out all formatting. */
export const plainText = (text: string): string => text.replace(TAGS, "");

/** Characters that web subtitles often spell out, by name. */
const ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  lrm: "\u200e",
  rlm: "\u200f",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

/** Turns the spelled-out characters of web subtitles into real ones. */
const readEntities = (text: string): string =>
  text.replace(
    /&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]+));/gi,
    (whole, decimal?: string, hex?: string, name?: string) => {
      if (name) return ENTITIES[name] ?? whole;
      const code = decimal ? Number(decimal) : parseInt(hex!, 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    },
  );

/** Reads one text of a web subtitle. A named speaker is written in front. */
const readWebText = (text: string): string =>
  readEntities(
    cleanTags(
      text
        .replace(/<v(?:\.[^\s>]*)?\s+([^>]+)>/gi, "$1: ")
        .replace(/<\d[\d:.]*>/g, "")
        // Formatting may carry a class, such as <i.foreign>.
        .replace(/<([ibu])[.\s][^>]*>/gi, "<$1>"),
    ),
  );

/** Reads SRT and WebVTT. Both are lists of a time line with text below. */
const readTimed = (lines: readonly string[], isWeb: boolean): ReadCues => {
  const cues: Cue[] = [];
  const issues: string[] = [];
  const places = lines.flatMap((line, index) =>
    line.includes("-->") ? [index] : [],
  );
  places.forEach((place, order) => {
    const [from, rest = ""] = lines[place].split("-->");
    // Web subtitles may name a position after the time.
    const [to] = rest.trim().split(/\s+/);
    const [start, end] = [readClock(from), readClock(to ?? "")];
    let below = lines.slice(place + 1, places[order + 1] ?? lines.length);
    if (isWeb) {
      const gap = below.findIndex((line) => !line.trim());
      if (gap >= 0) below = below.slice(0, gap);
    } else if (order < places.length - 1) {
      // The number of the next one stands right above its time.
      while (below.length && !below.at(-1)!.trim()) below = below.slice(0, -1);
      if (/^\d+$/.test(below.at(-1)?.trim() ?? "")) below = below.slice(0, -1);
    }
    const raw = below.join("\n").trim();
    if (start === undefined || end === undefined) {
      issues.push(`Line ${place + 1} has a time that can't be read.`);
      return;
    }
    const text = isWeb
      ? readWebText(raw)
      : cleanTags(raw.replace(/\{\\[^}]*\}/g, ""));
    if (text.trim()) cues.push({ start, end, text });
  });
  return { format: isWeb ? "vtt" : "srt", cues, issues };
};

/** Reads SBV, as YouTube writes it: both times on one line, then the text. */
const readSbv = (lines: readonly string[]): ReadCues => {
  const cues: Cue[] = [];
  let current: Cue | undefined;
  for (const line of lines) {
    const [from, to, ...more] = line.split(",");
    const [start, end] = [readClock(from), readClock(to ?? "")];
    if (start !== undefined && end !== undefined && !more.length) {
      current = { start, end, text: "" };
      cues.push(current);
    } else if (current)
      current.text += `${current.text && "\n"}${line.replaceAll("[br]", "\n")}`;
  }
  return {
    format: "sbv",
    cues: cues
      .map((cue) => ({ ...cue, text: cue.text.trim() }))
      .filter(({ text }) => text),
    issues: [],
  };
};

/** Reads the text of an ASS file, where formatting stands in braces. */
const readAssText = (text: string): string => {
  const open = new Set<string>();
  const plain = text
    .replace(/\{([^}]*)\}/g, (_, codes: string) =>
      [...codes.matchAll(/\\([ibu])(\d+)/g)]
        .map(([, name, value]) => {
          const isOn = value !== "0";
          if (isOn === open.has(name)) return "";
          if (isOn) open.add(name);
          else open.delete(name);
          return isOn ? `<${name}>` : `</${name}>`;
        })
        .join(""),
    )
    .replace(/\\N|\\n/g, "\n")
    .replace(/\\h/g, "\u00a0");
  return `${plain}${[...open]
    .reverse()
    .map((name) => `</${name}>`)
    .join("")}`;
};

/** Reads ASS and SSA. The order of the fields is named in the file itself. */
const readAss = (lines: readonly string[]): ReadCues => {
  const cues: Cue[] = [];
  const issues: string[] = [];
  let isEvents = false;
  let fields = [
    "layer",
    "start",
    "end",
    "style",
    "name",
    "marginl",
    "marginr",
    "marginv",
    "effect",
    "text",
  ];
  let drawings = 0;
  lines.forEach((line, index) => {
    if (/^\[.*\]/.test(line)) isEvents = /^\[events\]/i.test(line);
    if (!isEvents) return;
    const [, kind, rest] = /^(format|dialogue)\s*:\s*(.*)$/i.exec(line) ?? [];
    if (!kind) return;
    if (kind.toLowerCase() === "format") {
      fields = rest.split(",").map((name) => name.trim().toLowerCase());
      return;
    }
    const parts = rest.split(",");
    /** Gives a field of this line. The last one may contain commas. */
    const field = (name: string) => {
      const place = fields.indexOf(name);
      return place === fields.length - 1
        ? parts.slice(place).join(",")
        : (parts[place] ?? "");
    };
    const [start, end] = [readClock(field("start")), readClock(field("end"))];
    const raw = field("text");
    if (start === undefined || end === undefined) {
      issues.push(`Line ${index + 1} has a time that can't be read.`);
      return;
    }
    if (/\\p[1-9]/.test(raw)) {
      drawings += 1;
      return;
    }
    const text = readAssText(raw).trim();
    if (plainText(text).trim()) cues.push({ start, end, text });
  });
  if (drawings)
    issues.push(
      `${drawings} drawn ${drawings === 1 ? "shape was" : "shapes were"} left out, because only text can be kept.`,
    );
  return { format: "ass", cues, issues };
};

/** Reads a time of a song. Its minutes go on counting after an hour, unlike those of other formats. */
const readSongClock = (text: string): number | undefined => {
  const found = /^(\d+):(\d{1,2}(?:\.\d{1,3})?)$/.exec(text);
  return found ? Number(found[1]) * 60 + Number(found[2]) : readClock(text);
};

/** Reads LRC, the format for lyrics. Each line is shown until the next one begins. */
const readLrc = (lines: readonly string[]): ReadCues => {
  let offset = 0;
  const found: { start: number; text: string }[] = [];
  for (const line of lines) {
    const shift = /^\[offset:\s*([+-]?\d+)\s*\]/i.exec(line);
    if (shift) offset = Number(shift[1]) / 1000;
    const times = [...line.matchAll(/\[(\d+:\d{1,2}(?:[.:]\d{1,3})?)\]/g)];
    const text = line
      .replace(/\[[^\]]*\]/g, "")
      .replace(/<\d+:\d+(?:[.:]\d+)?>/g, "")
      .trim();
    for (const [, time] of times) {
      const start = readSongClock(time);
      if (start !== undefined) found.push({ start, text });
    }
  }
  found.sort((a, b) => a.start - b.start);
  return {
    format: "lrc",
    cues: found
      .map(({ start, text }, index) => ({
        // A positive number means that the words come earlier.
        start: Math.max(0, start - offset),
        end: Math.max(
          0,
          (found[index + 1]?.start ?? start + LAST_LINE) - offset,
        ),
        text,
      }))
      .filter(({ text }) => text),
    issues: [],
  };
};

/** Reads a subtitle file of any known kind. Gives nothing when it is none. */
export const readCues = (source: string): ReadCues | undefined => {
  const lines = source.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);
  /** Tells whether a line looks like this. */
  const has = (pattern: RegExp) => lines.some((line) => pattern.test(line));
  const read = /^WEBVTT/.test(lines.find((line) => line.trim()) ?? "")
    ? readTimed(lines, true)
    : has(/^\[events\]/i)
      ? readAss(lines)
      : has(/-->/)
        ? readTimed(lines, false)
        : has(/^\s*\d+:\d+:\d+\.\d+,\d+:\d+:\d+\.\d+\s*$/)
          ? readSbv(lines)
          : has(/^\s*\[\d+:\d{1,2}([.:]\d+)?\]/)
            ? readLrc(lines)
            : undefined;
  if (!read?.cues.length) return undefined;
  const wrong = read.cues.filter(({ start, end }) => end <= start).length;
  return {
    ...read,
    // Players expect them in order. Those that begin together keep their order.
    cues: read.cues.sort((a, b) => a.start - b.start),
    issues: [
      ...read.issues,
      ...(wrong
        ? [
            `${wrong} ${wrong === 1 ? "subtitle ends" : "subtitles end"} before ${wrong === 1 ? "it begins" : "they begin"}.`,
          ]
        : []),
    ],
  };
};

/** Head of an ASS file: white letters with a black edge at the bottom, as most programs show them. */
const ASS_HEAD = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,64,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,3,1,2,96,96,54,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

/** Spells out what has a meaning of its own in web subtitles, but leaves the formatting. */
const writeWebText = (text: string): string =>
  text
    .split(/(<\/?[ibu]>)/)
    .map((part, index) =>
      index % 2
        ? part
        : part
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;"),
    )
    .join("");

/** Takes out empty lines, which would end a subtitle too early. */
const closeGaps = (text: string): string =>
  text
    .split("\n")
    .filter((line) => line.trim())
    .join("\n");

/** Writes subtitles as a file. */
export const writeCues = (cues: readonly Cue[], format: CueFormat): string => {
  const tidy = cues.map((cue) => ({ ...cue, text: closeGaps(cue.text) }));
  if (format === "srt")
    return tidy
      .map(
        ({ start, end, text }, index) =>
          `${index + 1}\n${writeClock(start, 3, ",")} --> ${writeClock(end, 3, ",")}\n${text}\n`,
      )
      .join("\n");
  if (format === "vtt")
    return `WEBVTT\n\n${tidy
      .map(
        ({ start, end, text }) =>
          `${writeClock(start, 3, ".")} --> ${writeClock(end, 3, ".")}\n${writeWebText(text)}\n`,
      )
      .join("\n")}`;
  if (format === "sbv")
    return tidy
      .map(
        ({ start, end, text }) =>
          `${writeClock(start, 3, ".").replace(/^0/, "")},${writeClock(end, 3, ".").replace(/^0/, "")}\n${plainText(text)}\n`,
      )
      .join("\n");
  if (format === "ass")
    return `${ASS_HEAD}${tidy
      .map(
        ({ start, end, text }) =>
          `Dialogue: 0,${writeClock(start, 2, ".").replace(/^0/, "")},${writeClock(end, 2, ".").replace(/^0/, "")},Default,,0,0,0,,${text
            .replace(TAGS, (_, off: string, name: string) =>
              off ? `{\\${name.toLowerCase()}0}` : `{\\${name.toLowerCase()}1}`,
            )
            .replaceAll("\n", "\\N")}\n`,
      )
      .join("")}`;
  return tidy
    .map(({ start, end, text }, index) => {
      /** Writes a time in minutes, as songs have it. */
      const stamp = (time: number) => {
        const all = Math.round(time * 100);
        return `[${String(Math.floor(all / 6000)).padStart(2, "0")}:${String(Math.floor((all % 6000) / 100)).padStart(2, "0")}.${String(all % 100).padStart(2, "0")}]`;
      };
      // An empty line clears the words when there is a pause.
      const pause = (tidy[index + 1]?.start ?? Infinity) - end > 1;
      return `${stamp(start)}${plainText(text).replaceAll("\n", " ")}\n${pause ? `${stamp(end)}\n` : ""}`;
    })
    .join("");
};

/** Writes only the words, for reading. A pause of some seconds starts a new paragraph. */
export const writeTranscript = (
  cues: readonly Cue[],
  /** Whether each subtitle stays on its own line, with its time in front. */
  withTimes: boolean,
): string => {
  if (withTimes)
    return cues
      .map(
        ({ start, text }) =>
          `${writeClock(start, 3, ".").slice(0, 8)}  ${plainText(text).replace(/\s+/g, " ").trim()}\n`,
      )
      .join("");
  let made = "";
  cues.forEach(({ start, text }, index) => {
    const words = plainText(text).replace(/\s+/g, " ").trim();
    const last = cues[index - 1];
    if (last) made += start - last.end > 2.5 ? "\n\n" : " ";
    made += words;
  });
  return made && `${made}\n`;
};

/** Finds the subtitles that are shown at a moment. */
export const cuesAt = (cues: readonly Cue[], time: number): Cue[] =>
  cues.filter(({ start, end }) => time >= start && time < end);

/** A change of all times: they are multiplied, then moved. */
export type Timing = { factor: number; shift: number };

/** Works out the change that puts two moments where they belong. */
export const fitTiming = (
  [first, second]: readonly [number, number],
  [firstTarget, secondTarget]: readonly [number, number],
): Timing | undefined => {
  const factor = (secondTarget - firstTarget) / (second - first);
  return Number.isFinite(factor) && factor > 0
    ? { factor, shift: firstTarget - first * factor }
    : undefined;
};

/** Changes the times of all subtitles from a moment on. What would end before the video begins is dropped. */
export const retime = (
  cues: readonly Cue[],
  { factor, shift }: Timing,
  from = 0,
): Cue[] =>
  cues
    .map((cue) =>
      cue.start < from
        ? cue
        : {
            ...cue,
            start: Math.max(0, cue.start * factor + shift),
            end: cue.end * factor + shift,
          },
    )
    .filter(({ end }) => end > 0)
    .sort((a, b) => a.start - b.start);

/** Changes the times inside an ASS file and leaves everything else as it is, such as colors and positions. */
export const shiftAssTimes = (
  source: string,
  { factor, shift }: Timing,
  from = 0,
): string => {
  let isEvents = false;
  let [startAt, endAt] = [1, 2];
  return source
    .split(/(?<=\n)/)
    .flatMap((line) => {
      if (/^\[.*\]/.test(line)) isEvents = /^\[events\]/i.test(line);
      if (!isEvents) return [line];
      const [, head, rest] =
        /^((?:format|dialogue|comment)\s*:\s*)([^]*)$/i.exec(line) ?? [];
      if (!head) return [line];
      const parts = rest.split(",");
      if (/^format/i.test(head)) {
        const names = parts.map((name) => name.trim().toLowerCase());
        [startAt, endAt] = [names.indexOf("start"), names.indexOf("end")];
        return [line];
      }
      const start = readClock(parts[startAt] ?? "");
      const end = readClock(parts[endAt] ?? "");
      if (start === undefined || end === undefined || start < from)
        return [line];
      if (end * factor + shift <= 0) return [];
      /** Writes a time the way ASS has it. */
      const write = (time: number) =>
        writeClock(time * factor + shift, 2, ".").replace(/^0/, "");
      return [
        `${head}${parts.with(startAt, write(start)).with(endAt, write(end)).join(",")}`,
      ];
    })
    .join("");
};

/** Kinds of subtitle files, the usual one first. */
export const CUE_FORMATS = [
  {
    value: "srt",
    label: "SRT",
    mime: "application/x-subrip",
    hint: "Works nearly everywhere: players, TVs, YouTube and editing programs.",
  },
  {
    value: "vtt",
    label: "WebVTT",
    mime: "text/vtt",
    hint: "For video on websites.",
  },
  {
    value: "ass",
    label: "ASS",
    mime: "text/x-ssa",
    hint: "For Aegisub and players such as VLC. Colors and positions can be added there.",
  },
  {
    value: "sbv",
    label: "SBV",
    mime: "text/plain",
    hint: "An older format of YouTube. It has no italics or bold.",
  },
  {
    value: "lrc",
    label: "LRC",
    mime: "text/plain",
    hint: "Lyrics for music players. Each entry becomes one line.",
  },
] as const satisfies readonly {
  value: CueFormat;
  label: string;
  mime: string;
  hint: string;
}[];

/** Endings of subtitle files, for the Open button. */
export const CUE_FILES = ".srt,.vtt,.sbv,.ass,.ssa,.lrc,.txt";

/** Said when a file holds no subtitles. */
export const NO_CUES =
  "No subtitles were found in this. SRT, WebVTT, SBV, ASS, SSA and LRC files can be read.";
