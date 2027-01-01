import {
  changeFrames,
  nameSong,
  readCover,
  readFields,
  readTag,
  writeTag,
  type Cover,
  type Field,
  type Fields,
  type Mp3Tag,
} from "./tag";

/** A file with its details, as they are in the file and as they were typed. */
export type Song = {
  id: number;
  file: File;
  tag: Mp3Tag;
  saved: Fields;
  fields: Fields;
  cover?: Cover;
  /** Whether the cover is another one than in the file. */
  hasNewCover: boolean;
};

/** Details that songs of an album have in common. */
const SHARED: readonly Field[] = [
  "artist",
  "album",
  "albumArtist",
  "year",
  "genre",
];

/** Opens an MP3. */
export const openSong = async (id: number, file: File): Promise<Song> => {
  const tag = await readTag(file);
  const saved = readFields(tag);
  return {
    id,
    file,
    tag,
    saved,
    fields: saved,
    cover: readCover(tag),
    hasNewCover: false,
  };
};

/** Finds typing slips in one song. What was in the file before may stay, such as A1 from a record. */
export const findSlips = ({
  fields,
  saved,
}: Song): Partial<Record<Field, string>> =>
  Object.fromEntries(
    Object.entries(checkFields(fields)).filter(
      ([field]) => fields[field as Field] !== saved[field as Field],
    ),
  );

/** Checks how numbers are written. */
export const checkFields = ({
  track,
  disc,
  year,
  bpm,
}: Fields): Partial<Record<Field, string>> => {
  const place = /^\d+(\s*\/\s*\d+)?$/;
  return {
    ...(track.trim() &&
      !place.test(track.trim()) && { track: "Write it like 3 or 3/12" }),
    ...(disc.trim() &&
      !place.test(disc.trim()) && { disc: "Write it like 1 or 1/2" }),
    ...(year.trim() &&
      !/^\d{4}$/.test(year.trim()) && { year: "Four digits, like 1997" }),
    ...(bpm.trim() &&
      !/^\d+([.,]\d+)?$/.test(bpm.trim()) && { bpm: "A number, like 120" }),
  };
};

/** Gives what one song has in common with its album to all of them. */
export const shareDetails = (songs: readonly Song[], from: Song): Song[] =>
  songs.map((song) => ({
    ...song,
    fields: {
      ...song.fields,
      ...Object.fromEntries(SHARED.map((field) => [field, from.fields[field]])),
    },
    ...(song !== from && { cover: from.cover, hasNewCover: true }),
  }));

/** Numbers songs in the order of the list. */
export const numberSongs = (songs: readonly Song[]): Song[] =>
  songs.map((song, index) => ({
    ...song,
    fields: { ...song.fields, track: `${index + 1}/${songs.length}` },
  }));

/** Takes out everything, also what the form doesn't show. */
export const emptySong = (song: Song): Song => ({
  ...song,
  tag: { ...song.tag, frames: [], end: song.tag.soundEnd },
  saved: emptied(song.saved),
  fields: emptied(song.fields),
  cover: undefined,
  hasNewCover: false,
});

/** Empties all fields. */
const emptied = (fields: Fields): Fields =>
  Object.fromEntries(Object.keys(fields).map((field) => [field, ""])) as Fields;

/** Makes the new file. Only what was changed is written anew. */
export const saveSong = (
  { file, tag, saved, fields, cover, hasNewCover }: Song,
  rename: boolean,
): File => {
  const changes = Object.fromEntries(
    Object.entries(fields).filter(
      ([field, text]) => text !== saved[field as Field],
    ),
  );
  return writeTag(
    file,
    tag,
    changeFrames(tag, changes, hasNewCover ? (cover ?? null) : undefined),
    rename ? nameSong(fields, file.name) : file.name,
  );
};
