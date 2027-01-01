import { parseBuffer } from "music-metadata";
import { describe, expect, it } from "vitest";

import { nameGenre } from "./genres";
import { joinBytes, readFrames, writeFrames } from "./id3";
import {
  changeFrames,
  guessFromName,
  nameSong,
  readCover,
  readFields,
  readTag,
  writeTag,
  type Cover,
  type Fields,
} from "./tag";

/** Ten silent pieces of MP3 sound: MPEG 1, 128 kbps, 44.1 kHz. */
const SOUND = joinBytes(
  ...Array.from({ length: 10 }, () => {
    const frame = new Uint8Array(417);
    frame.set([0xff, 0xfb, 0x90, 0x00]);
    return frame;
  }),
);
const PNG: Cover = {
  mime: "image/png",
  data: Uint8Array.from([137, 80, 78, 71, 0, 255, 0, 1, 2]),
};
const SONG: Partial<Fields> = {
  title: "नमस्ते",
  artist: "Björk",
  album: "Plain",
  albumArtist: "Various",
  track: "3/12",
  disc: "1/2",
  year: "1997",
  genre: "Rock",
  composer: "Somebody",
  bpm: "120",
  comment: "Für später",
  lyrics: "First line\nSecond line",
};

/** Makes a file from pieces of bytes. */
const makeFile = (...pieces: Uint8Array<ArrayBuffer>[]): File =>
  new File(pieces, "song.mp3");

/** Reads all bytes of a file. */
const bytesOf = async (file: Blob) => new Uint8Array(await file.arrayBuffer());

/** Turns letters into bytes. */
const letters = (text: string) =>
  Uint8Array.from(text, (letter) => letter.charCodeAt(0));

describe("MP3 tags", () => {
  it.each([3, 4] as const)(
    "writes ID3v2.%i that others read",
    async (version) => {
      const file = makeFile(SOUND);
      const tag = { ...(await readTag(file)), version };
      const made = writeTag(file, tag, changeFrames(tag, SONG, PNG), "new.mp3");
      const { common } = await parseBuffer(await bytesOf(made), "audio/mpeg");
      expect(common).toMatchObject({
        title: SONG.title,
        artist: SONG.artist,
        album: SONG.album,
        albumArtist: SONG.albumArtist,
        trackNumber: 3,
        trackTotal: 12,
        discNumber: 1,
        discTotal: 2,
        year: 1997,
        genres: ["Rock"],
        composers: ["Somebody"],
        bpm: 120,
      });
      expect(common.comments?.[0].text).toBe(SONG.comment);
      expect(common.lyrics?.[0].text).toBe(SONG.lyrics);
      expect([...common.picture![0].data]).toEqual([...PNG.data]);

      const again = await readTag(made);
      expect(again.version).toBe(version);
      expect(readFields(again)).toEqual(SONG);
      expect(readCover(again)).toEqual(PNG);
      // The sound is the very same.
      expect(await bytesOf(made.slice(again.start, again.end))).toEqual(SOUND);
    },
  );

  it("keeps entries that it doesn't know", async () => {
    const other = {
      id: "TXXX",
      flags: [0, 0] as const,
      data: letters("\0gain\0-3 dB"),
    };
    const hidden = {
      id: "COMM",
      flags: [0, 0] as const,
      data: letters("\0engiTunNORM\0 0001"),
    };
    const file = makeFile(writeFrames([other, hidden], 3), SOUND);
    const tag = await readTag(file);
    expect(readFields(tag).comment).toBe("");
    const frames = changeFrames(tag, { title: "New", comment: "Mine" });
    expect(frames).toContainEqual(other);
    expect(frames).toContainEqual(hidden);
    expect(
      changeFrames({ ...tag, frames }, { title: "", comment: "" }),
    ).toEqual([other, hidden]);
  });

  it("reads ID3v2.2 with a picture", async () => {
    const title = letters("TT2\0\0\x04\0Old");
    const picture = joinBytes(letters("PIC\0\0\x09\0PNG\x03\0"), [1, 2, 3]);
    const body = joinBytes(title, picture);
    const head = joinBytes(letters("ID3"), [2, 0, 0, 0, 0, 0, body.length]);
    const tag = await readTag(makeFile(head, body, SOUND));
    expect(readFields(tag).title).toBe("Old");
    expect(readCover(tag)).toEqual({
      mime: "image/png",
      data: Uint8Array.from([1, 2, 3]),
    });
  });

  it("reads and replaces the small tag at the end", async () => {
    const old = new Uint8Array(128);
    old.set(letters("TAGShort title"));
    old.set(letters("Some artist"), 33);
    old.set(letters("1984"), 93);
    old.set([0, 7, 17], 125);
    const file = makeFile(SOUND, old);
    const tag = await readTag(file);
    expect(readFields(tag)).toMatchObject({
      title: "Short title",
      artist: "Some artist",
      year: "1984",
      track: "7",
      genre: "Rock",
    });
    const made = writeTag(file, tag, tag.frames, "a.mp3");
    const again = await readTag(made);
    expect(again.end).toBe(made.size);
    expect(readFields(again).title).toBe("Short title");
  });

  it("copes with the sizes that old versions of iTunes wrote", () => {
    const data = joinBytes([0], new Uint8Array(300).fill(97));
    const body = joinBytes(
      letters("TIT2"),
      [0, 0, 1, 45, 0, 0],
      data,
      letters("TPE1"),
      [0, 0, 0, 2, 0, 0, 0, 66],
    );
    expect(readFrames(body, 4, 0).map(({ id }) => id)).toEqual([
      "TIT2",
      "TPE1",
    ]);
  });

  it("takes everything out", async () => {
    const file = makeFile(
      writeFrames(
        changeFrames(
          { version: 3, frames: [], start: 0, end: 0, soundEnd: 0 },
          SONG,
        ),
        3,
      ),
      SOUND,
    );
    const tag = await readTag(file);
    expect(await bytesOf(writeTag(file, tag, [], "a.mp3"))).toEqual(SOUND);
  });

  it("finds tags of other kinds behind the sound", async () => {
    const entry = letters("\x06\0\0\0\0\0\0\0Artist\0Secret");
    /** Writes the head or the foot of an APE tag. */
    const edge = (flags: number) => {
      const bytes = new Uint8Array(32);
      bytes.set(letters("APETAGEX"));
      const view = new DataView(bytes.buffer);
      view.setUint32(8, 2000, true);
      view.setUint32(12, entry.length + 32, true);
      view.setUint32(16, 1, true);
      view.setUint32(20, flags, true);
      return bytes;
    };
    const ape = joinBytes(edge(0xa0000000), entry, edge(0x80000000));
    const lyrics = letters("LYRICSBEGININD0000210000021LYRICS200");
    for (const more of [[ape], [lyrics], [lyrics, ape]]) {
      const tag = await readTag(makeFile(SOUND, ...more));
      expect(tag.soundEnd).toBe(SOUND.length);
      // An ordinary change keeps them, as they may hold volume data.
      expect(tag.end).toBeGreaterThan(SOUND.length);
    }
  });

  it.each([
    ["17", "Rock"],
    ["(17)", "Rock"],
    ["(17)Indie", "Indie"],
    ["80", "Folk"],
    ["80s", "80s"],
    ["2Step", "2Step"],
    ["90's Pop", "90's Pop"],
    ["999", "999"],
  ])("names the genre %s", (text, name) => {
    expect(nameGenre(text)).toBe(name);
  });

  it("refuses other files", async () => {
    await expect(readTag(makeFile(letters("RIFF1234WAVE")))).rejects.toThrow(
      "isn't an MP3",
    );
    // Quiet sound without compression is full of bytes that look like the start of a piece.
    let seed = 7;
    const quiet = new Int16Array(300_000).map(() => {
      seed = (seed * 16807) % 2147483647;
      return (seed % 1200) - 1100;
    });
    await expect(
      readTag(makeFile(new Uint8Array(quiet.buffer))),
    ).rejects.toThrow("isn't an MP3");
  });

  it("names files and reads names", () => {
    expect(nameSong({ artist: "AC/DC", title: "What?" }, "x.mp3")).toBe(
      "AC DC - What.mp3",
    );
    expect(nameSong({ artist: "A", title: "" }, "x.mp3")).toBe("x.mp3");
    expect(guessFromName("03 - Some One - A Song.mp3")).toEqual({
      track: "3",
      artist: "Some One",
      title: "A Song",
    });
    expect(guessFromName("voice_note.mp3")).toEqual({ title: "voice note" });
    expect(guessFromName("99 Luftballons.mp3")).toEqual({
      track: "99",
      title: "Luftballons",
    });
  });
});
