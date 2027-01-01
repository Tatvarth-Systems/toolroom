import { Problem } from "@/tools/files/_kit/problems";

import { readMp3Frame } from "../_kit/mp3-frame";
import { nameGenre } from "./genres";
import {
  contentOf,
  decodeText,
  encodeText,
  encodingFor,
  endMark,
  joinBytes,
  readFrames,
  readSafeSize,
  splitText,
  writeFrames,
  type Frame,
  type Version,
} from "./id3";

/** What people can change. Each has its own entry in the file. */
const TEXT_FRAMES = {
  title: ["TIT2"],
  artist: ["TPE1"],
  album: ["TALB"],
  albumArtist: ["TPE2"],
  track: ["TRCK"],
  disc: ["TPOS"],
  // The older version splits a date, so its parts go together.
  year: ["TDRC", "TYER", "TDAT", "TIME"],
  genre: ["TCON"],
  composer: ["TCOM"],
  bpm: ["TBPM"],
} as const;

type TextField = keyof typeof TEXT_FRAMES;
export type Field = TextField | "comment" | "lyrics";
export type Fields = Record<Field, string>;

export type Cover = { mime: string; data: Uint8Array<ArrayBuffer> };

/** The tag of a file, and where its sound begins and ends. */
export type Mp3Tag = {
  version: Version;
  frames: readonly Frame[];
  start: number;
  end: number;
  /** Where the sound ends when the tags of other kinds behind it are left out too. */
  soundEnd: number;
};

const TEXT_FIELDS = Object.keys(TEXT_FRAMES) as TextField[];
const EMPTY = Object.fromEntries(
  [...TEXT_FIELDS, "comment", "lyrics"].map((field) => [field, ""]),
) as Fields;

/** How far to look for the first piece of sound behind the tag, in bytes. */
const SEARCH = 256 * 1024;

/** Reads some bytes of a file. */
const readBytes = async (
  file: Blob,
  from: number,
  to: number,
): Promise<Uint8Array> =>
  new Uint8Array(await file.slice(from, to).arrayBuffer());

/** Pieces that have to follow each other. Fewer turn up by chance in quiet sound of other formats. */
const CHAIN = 8;

/** Starts of WAV, OGG, FLAC, AIFF, Matroska and MP4 files. */
const OTHERS = /^(?:RIFF|OggS|fLaC|FORM|\x1aE\xdf\xa3|[^]{4}ftyp)/;

/** Whether MP3 sound begins somewhere in these bytes. */
const holdsMp3 = (
  bytes: Uint8Array,
  /** Whether the file ends with them. */
  isWhole: boolean,
): boolean => {
  if (OTHERS.test(String.fromCharCode(...bytes.subarray(0, 8)))) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  for (let start = 0; start + 4 <= bytes.length; start += 1) {
    if (bytes[start] !== 255) continue;
    let at = start;
    let count = 0;
    while (count < CHAIN && at + 4 <= bytes.length) {
      const frame = readMp3Frame(view.getUint32(at));
      if (!frame) break;
      at += frame.size;
      count += 1;
    }
    // A very short file may end earlier.
    if (count === CHAIN || (isWhole && count > 0 && at >= bytes.length))
      return true;
  }
  return false;
};

/** Reads the small tag of 128 bytes that old programs put at the end of a file. */
const readOldTag = (bytes: Uint8Array): Partial<Fields> => {
  /** Reads a text of a fixed length. */
  const text = (from: number, length: number) =>
    decodeText(0, bytes.subarray(from, from + length))
      .split("\0")[0]
      .trim();
  const hasTrack = bytes[125] === 0 && bytes[126] !== 0;
  return {
    title: text(3, 30),
    artist: text(33, 30),
    album: text(63, 30),
    year: text(93, 4),
    comment: text(97, hasTrack ? 28 : 30),
    track: hasTrack ? String(bytes[126]) : "",
    genre: bytes[127] < 192 ? nameGenre(String(bytes[127])) : "",
  };
};

/** Finds where the sound ends by stepping over the APE and Lyrics3 tags that some programs put behind it. */
const findSoundEnd = async (
  file: Blob,
  start: number,
  end: number,
): Promise<number> => {
  for (;;) {
    const foot = await readBytes(file, Math.max(start, end - 32), end);
    if (foot.length < 32) return end;
    const view = new DataView(foot.buffer, foot.byteOffset, 32);
    let size = 0;
    if (decodeText(0, foot.subarray(0, 8)) === "APETAGEX")
      // The size leaves out the head, which a bit announces.
      size =
        view.getUint32(12, true) + (view.getUint32(20, true) >>> 31 ? 32 : 0);
    else if (decodeText(0, foot.subarray(23)) === "LYRICS200")
      size = Number(decodeText(0, foot.subarray(17, 23))) + 15;
    if (!(size >= 32) || end - size < start) return end;
    end -= size;
  }
};

/** Finds the tag of an MP3 and reads it. */
export const readTag = async (file: Blob): Promise<Mp3Tag> => {
  let start = 0;
  let version: Version = 3;
  let frames: Frame[] | undefined;
  for (;;) {
    const head = await readBytes(file, start, start + 10);
    if (head.length < 10 || decodeText(0, head.subarray(0, 3)) !== "ID3") break;
    const [, , , second, , flags] = head;
    const size = readSafeSize(head, 6);
    // Only the first of several tags counts; the others would be read by some players and not by others.
    if (!frames && second >= 2 && second <= 4) {
      const body = await readBytes(file, start + 10, start + 10 + size);
      frames = readFrames(body, second, flags);
      version = second === 4 ? 4 : 3;
    }
    start += 10 + size + (second === 4 && flags & 0x10 ? 10 : 0);
  }
  const isWhole = start + SEARCH >= file.size;
  if (!holdsMp3(await readBytes(file, start, start + SEARCH), isWhole))
    throw new Problem(
      "This isn't an MP3 file. Turn it into one with the Audio Converter first, then add its details here.",
    );
  const tail = await readBytes(
    file,
    Math.max(start, file.size - 128),
    file.size,
  );
  const hasOld =
    tail.length === 128 && decodeText(0, tail.subarray(0, 3)) === "TAG";
  const end = file.size - (hasOld ? 128 : 0);
  const tag: Mp3Tag = {
    version,
    frames: frames ?? [],
    start,
    end,
    soundEnd: await findSoundEnd(file, start, end),
  };
  return hasOld && !tag.frames.length
    ? { ...tag, frames: changeFrames(tag, readOldTag(tail)) }
    : tag;
};

/** Reads an entry that holds only text. Several values stand side by side. */
const readText = (frame: Frame, version: Version): string => {
  const content = contentOf(frame, version);
  if (!content?.length) return "";
  return decodeText(content[0], content.subarray(1))
    .replaceAll("\uFEFF", "")
    .split("\0")
    .filter(Boolean)
    .join(" / ");
};

/** Reads a comment or lyrics: a language, a name and the text. */
const readNote = (
  frame: Frame,
  version: Version,
): { name: string; text: string } | undefined => {
  const content = contentOf(frame, version);
  if (!content || content.length < 5) return undefined;
  const [name, rest] = splitText(content[0], content.subarray(4));
  const [text] = splitText(content[0], rest);
  return { name, text };
};

/** Tells comments that people wrote from the ones that programs hide in a file, which have a name. */
const isOwnComment = (frame: Frame, version: Version): boolean =>
  frame.id === "COMM" && !readNote(frame, version)?.name;

/** Reads everything that can be changed. */
export const readFields = ({ frames, version }: Mp3Tag): Fields => {
  const fields = { ...EMPTY };
  for (const field of TEXT_FIELDS) {
    const names: readonly string[] = TEXT_FRAMES[field];
    const frame = names
      .slice(0, 2)
      .map((id) => frames.find((candidate) => candidate.id === id))
      .find(Boolean);
    if (frame) fields[field] = readText(frame, version);
  }
  fields.year = fields.year.slice(0, 4);
  fields.genre = nameGenre(fields.genre);
  const comment = frames.find((frame) => isOwnComment(frame, version));
  const lyrics = frames.find(({ id }) => id === "USLT");
  fields.comment = (comment && readNote(comment, version)?.text) ?? "";
  fields.lyrics = (lyrics && readNote(lyrics, version)?.text) ?? "";
  return fields;
};

/** Reads the front cover, or the first picture if none is called that. */
export const readCover = ({ frames, version }: Mp3Tag): Cover | undefined => {
  const pictures = frames.flatMap((frame) => {
    const content = frame.id === "APIC" ? contentOf(frame, version) : undefined;
    if (!content) return [];
    const [mime, rest] = splitText(0, content.subarray(1));
    const [, data] = splitText(content[0], rest.subarray(1));
    return data.length ? [{ mime, kind: rest[0], data: data.slice() }] : [];
  });
  const found = pictures.find(({ kind }) => kind === 3) ?? pictures[0];
  if (!found) return undefined;
  const { mime, data } = found;
  return { mime: mime.includes("/") ? mime.toLowerCase() : "image/jpeg", data };
};

/** Makes the entries for a changed field. */
const makeField = (field: Field, text: string, version: Version): Frame => {
  const encoding = encodingFor(version, text);
  if (field === "comment" || field === "lyrics")
    return {
      id: field === "comment" ? "COMM" : "USLT",
      flags: [0, 0],
      data: joinBytes(
        [encoding],
        encodeText(0, "und"),
        // The name in front is empty, but still has to say how it is written.
        encoding === 1 ? encodeText(1, "") : [],
        endMark(encoding),
        encodeText(encoding, text),
      ),
    };
  const id = field === "year" && version === 3 ? "TYER" : TEXT_FRAMES[field][0];
  return {
    id,
    flags: [0, 0],
    data: joinBytes([encoding], encodeText(encoding, text)),
  };
};

/** Tells whether an entry belongs to a field. */
const belongsTo = (frame: Frame, field: Field, version: Version): boolean => {
  if (field === "comment") return isOwnComment(frame, version);
  if (field === "lyrics") return frame.id === "USLT";
  return (TEXT_FRAMES[field] as readonly string[]).includes(frame.id);
};

/** Puts changed fields into a tag. Everything else stays exactly as it is. */
export const changeFrames = (
  { frames, version }: Mp3Tag,
  changes: Partial<Fields>,
  /** A new cover, or null to take it out. */
  cover?: Cover | null,
): Frame[] => {
  const fields = Object.keys(changes) as Field[];
  const kept = frames.filter(
    (frame) =>
      !fields.some((field) => belongsTo(frame, field, version)) &&
      !(cover !== undefined && frame.id === "APIC"),
  );
  const added = fields.flatMap((field) => {
    const text = changes[field]!.trim();
    return text ? [makeField(field, text, version)] : [];
  });
  if (cover)
    added.push({
      id: "APIC",
      flags: [0, 0],
      data: joinBytes(
        [0],
        encodeText(0, cover.mime),
        // An end mark, the number for a front cover, and an empty description.
        [0, 3, 0],
        cover.data,
      ),
    });
  return [...added, ...kept];
};

/** Puts a tag in front of the untouched sound of a file. */
export const writeTag = (
  file: File,
  { version, start, end }: Mp3Tag,
  frames: readonly Frame[],
  name: string,
): File =>
  new File([writeFrames(frames, version), file.slice(start, end)], name, {
    type: "audio/mpeg",
  });

/** Names a file after its song, without letters that some systems forbid. */
export const nameSong = (
  { artist, title }: Pick<Fields, "artist" | "title">,
  fallback: string,
): string => {
  const song = [artist, title]
    .map((text) =>
      text
        .replace(/[\\/:*?"<>|]+/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean)
    .join(" - ");
  return title.trim() && song ? `${song}.mp3` : fallback;
};

/** Guesses artist and title from a name such as "03 Artist - Title.mp3". */
export const guessFromName = (name: string): Partial<Fields> => {
  const stem = name.replace(/\.[^.]{1,5}$/, "").replaceAll("_", " ");
  const [, track, song] = /^(\d{1,3})(?:\s*[-.)]\s*|\s+)(.+)$/.exec(stem) ?? [
    "",
    "",
    stem,
  ];
  const [first, ...rest] = song.split(/\s+[-–]\s+/);
  return {
    ...(track && { track: String(Number(track)) }),
    ...(rest.length
      ? { artist: first.trim(), title: rest.join(" - ").trim() }
      : { title: first.trim() }),
  };
};
