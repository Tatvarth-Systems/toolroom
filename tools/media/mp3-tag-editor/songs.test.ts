import { describe, expect, it } from "vitest";

import {
  checkFields,
  emptySong,
  findSlips,
  numberSongs,
  openSong,
  saveSong,
  shareDetails,
  type Song,
} from "./songs";

/** Makes an MP3 of a few silent pieces without a tag. */
const makeSong = (id: number): Promise<Song> => {
  const sound = new Uint8Array(417 * 5);
  for (let at = 0; at < sound.length; at += 417)
    sound.set([0xff, 0xfb, 0x90, 0x00], at);
  return openSong(id, new File([sound], `${id}.mp3`));
};

describe("songs", () => {
  it("shares details of an album and numbers its songs", async () => {
    const songs = await Promise.all([1, 2].map(makeSong));
    songs[1] = {
      ...songs[1],
      fields: { ...songs[1].fields, title: "Two", album: "Both" },
      cover: { mime: "image/png", data: Uint8Array.from([1]) },
      hasNewCover: true,
    };
    const [first, second] = numberSongs(shareDetails(songs, songs[1]));
    expect(first.fields).toMatchObject({
      title: "",
      album: "Both",
      track: "1/2",
    });
    expect(second.fields).toMatchObject({ title: "Two", track: "2/2" });
    const again = await openSong(3, saveSong(first, false));
    expect(again.fields.album).toBe("Both");
    expect(again.cover?.data).toEqual(Uint8Array.from([1]));
  });

  it("names the file after the song if wanted", async () => {
    const song = await makeSong(1);
    const typed = {
      ...song,
      fields: { ...song.fields, title: "T", artist: "A" },
    };
    expect(saveSong(typed, true).name).toBe("A - T.mp3");
    expect(saveSong(typed, false).name).toBe("1.mp3");
    expect(
      (await openSong(2, saveSong(emptySong(typed), false))).tag.frames,
    ).toEqual([]);
  });

  it("accepts odd values that were in the file before", async () => {
    const song = await makeSong(1);
    const record = { ...song.fields, track: "A1" };
    expect(findSlips({ ...song, saved: record, fields: record })).toEqual({});
    expect(
      Object.keys(
        findSlips({
          ...song,
          saved: record,
          fields: { ...record, track: "A2" },
        }),
      ),
    ).toEqual(["track"]);
  });

  it("finds typing slips", async () => {
    const { fields } = await makeSong(1);
    expect(checkFields(fields)).toEqual({});
    expect(
      checkFields({ ...fields, track: "3/12", year: "1997", bpm: "99.5" }),
    ).toEqual({});
    expect(
      Object.keys(
        checkFields({
          ...fields,
          track: "a",
          disc: "1/",
          year: "97",
          bpm: "x",
        }),
      ),
    ).toEqual(["track", "disc", "year", "bpm"]);
  });
});
