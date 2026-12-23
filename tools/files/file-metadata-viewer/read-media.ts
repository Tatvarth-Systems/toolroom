import { parseBlob, TrackType, type IPicture } from "music-metadata";

import { formatCount } from "@/tools/data/_table/format";
import { toBase64 } from "@/tools/developer/_kit/bytes";

import {
  distinct,
  durationText,
  fact,
  momentText,
  rateText,
  section,
  type Found,
  type Note,
  type Place,
  type Section,
} from "./logic";

/** Largest cover shown. */
const LARGEST_COVER = 8_000_000;
/** Largest description of a video that is searched. */
const LARGEST_HEAD = 50_000_000;
/** Files up to this size are read through when they don't state their length. */
const LARGEST_SCAN = 300_000_000;

/** What phones write beside the usual tags. */
type Phone = { place?: Place; turned: boolean };

/** Lists the boxes in a part of an MP4 file. */
const boxesOf = (bytes: Uint8Array): { name: string; body: Uint8Array }[] => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const boxes = [];
  let at = 0;
  while (at + 8 <= bytes.length) {
    const size = view.getUint32(at);
    if (size < 8 || at + size > bytes.length) break;
    boxes.push({
      name: String.fromCharCode(...bytes.subarray(at + 4, at + 8)),
      body: bytes.subarray(at + 8, at + size),
    });
    at += size;
  }
  return boxes;
};

/** Finds the box that describes a whole MP4 or MOV file. It can stand at the start or at the end. */
const readMovie = async (file: Blob): Promise<Uint8Array | undefined> => {
  let at = 0;
  for (let count = 0; count < 200 && at + 8 <= file.size; count += 1) {
    const view = new DataView(await file.slice(at, at + 16).arrayBuffer());
    let size = view.getUint32(0);
    if (size === 1 && view.byteLength === 16)
      size = Number(view.getBigUint64(8));
    if (size === 0) size = file.size - at;
    if (size < 8) return undefined;
    // The letters "moov".
    if (view.getUint32(4) === 0x6d6f6f76)
      return size > LARGEST_HEAD
        ? undefined
        : new Uint8Array(await file.slice(at + 8, at + size).arrayBuffer());
    at += size;
  }
  return undefined;
};

/** A place as phones write it into videos, such as "+15.4909+073.8278+010.000/". */
const PLACE =
  /([+-]\d{2}(?:\.\d+)?)([+-]\d{3}(?:\.\d+)?)(?:[+-]\d+(?:\.\d+)?)?(?:CRS[^/]{0,30})?\//;

/** Tells whether a track of a video is shown turned by a quarter, as with a phone held upright. */
const isTurned = (track: Uint8Array): boolean => {
  const head = boxesOf(track).find(({ name }) => name === "tkhd")?.body;
  if (!head?.length) return false;
  const view = new DataView(head.buffer, head.byteOffset, head.byteLength);
  // The matrix follows the times, which are longer in version 1.
  const at = view.getUint8(0) === 1 ? 52 : 40;
  return (
    at + 8 <= head.length &&
    view.getInt32(at) === 0 &&
    view.getInt32(at + 4) !== 0
  );
};

/** Reads the place and the turn of a video. Android and iPhone keep the place in different boxes, but write it alike. */
export const readPhone = async (file: Blob): Promise<Phone> => {
  const movie = await readMovie(file);
  const boxes = movie ? boxesOf(movie) : [];
  const found = boxes
    .filter(({ name }) => name === "udta" || name === "meta")
    .map(({ body }) => PLACE.exec(new TextDecoder("latin1").decode(body)))
    .find(Boolean);
  return {
    place: found
      ? { latitude: Number(found[1]), longitude: Number(found[2]) }
      : undefined,
    turned: boxes.some(({ name, body }) => name === "trak" && isTurned(body)),
  };
};

const CHANNELS: Readonly<Record<number, string>> = {
  1: "Mono",
  2: "Stereo",
  6: "5.1 surround",
  8: "7.1 surround",
};

/** Names of formats that people know, by what files call them. */
const FORMATS: readonly [code: RegExp, name: string][] = [
  [/avc|h\.?264/i, "H.264 (AVC)"],
  [/hvc1|hev1|hevc|h\.?265/i, "H.265 (HEVC)"],
  [/av01|^av1$/i, "AV1"],
  [/ap(ch|cn|cs|co|4h|4x)|prores/i, "Apple ProRes"],
  [/mpeglayer3|mpeg 1 layer 3/i, "MP3"],
  [/^mpeg-4\/aac$|^mp4a$/i, "AAC"],
];

/** Writes the format of a track. */
const formatText = (code = ""): string =>
  FORMATS.find(([pattern]) => pattern.test(code))?.[1] ??
  code.replace(/^<(.*)>$/, "$1");

/** Turns a cover into a data: address, the only kind of picture that the site shows. */
const coverOf = (picture: IPicture | undefined): string | undefined =>
  picture &&
  picture.data.length <= LARGEST_COVER &&
  /^image\/(jpeg|png|gif|webp)$/.test(picture.format)
    ? `data:${picture.format};base64,${toBase64(picture.data)}`
    : undefined;

/** Writes a place in a row, such as "3 of 12". */
const numbered = (place?: number, total?: number): string =>
  place ? `${place}${total ? ` of ${total}` : ""}` : "";

/** Reads the date that iPhones write, such as "2026-11-02T09:15:00+0530". */
const phoneDate = (text: string): string =>
  momentText(Date.parse(text.replace(/([+-]\d\d)(\d\d)$/, "$1:$2")));

/** Reads tags, length and formats of a sound or video file. */
export const readMedia = async (file: Blob): Promise<Found> => {
  const { common, format, native } = await parseBlob(file, {
    duration: file.size < LARGEST_SCAN,
  });
  const phone = await readPhone(file).catch((): Phone => ({ turned: false }));
  const written = Object.values(native).flat();
  /** Finds what phones and cameras write under names of their own. */
  const own = (name: string): string =>
    String(
      written.find(({ id }) => id.toLowerCase().endsWith(name))?.value ?? "",
    );
  const device = distinct([
    own("quicktime.make") || own("android.manufacturer"),
    own("quicktime.model") || own("android.model"),
  ]).join(" ");
  const tracks = format.trackInfo;
  const video = tracks.filter(({ type }) => type === TrackType.video);
  const audio = tracks.filter(({ type }) => type === TrackType.audio);
  const subtitles = tracks.filter(({ type }) => type === TrackType.subtitle);
  const placeText =
    phone.place && `${phone.place.latitude}, ${phone.place.longitude}`;
  /** Gives the language of a track unless it is stated as unknown. */
  const languageOf = (language = "") => (language === "und" ? "" : language);

  const sections: Section[] = [
    ...section("Title and artist", [
      ...fact("Title", common.title),
      ...fact("Artist", common.artists?.join(", ") || common.artist),
      ...fact("Album", common.album),
      ...fact("Album artist", common.albumArtist),
      // A full moment is the date of a recording, which has a place of its own.
      ...fact(
        "Year",
        /T\d/.test(common.date ?? "") ? "" : (common.date ?? common.year),
      ),
      ...fact("Track", numbered(common.trackNumber, common.trackTotal)),
      ...fact("Disc", numbered(common.discNumber, common.discTotal)),
      ...fact("Genre", common.genres?.join(", ")),
      ...fact("Composer", common.composers?.join(", ")),
      ...fact("Publisher", common.labels?.join(", ")),
      ...fact("Copyright", common.copyright),
      ...fact("ISRC", common.isrcs?.join(", ")),
      ...fact(
        "Comment",
        common.comments?.map(({ text }) => text ?? "").join("\n"),
      ),
      ...fact("Description", common.description?.join("\n")),
      ...fact("Lyrics", common.lyrics?.length ? "In the file" : ""),
      ...fact("Cover", common.picture?.length ? "In the file" : ""),
    ]),
    ...section("Recording", [
      ...fact(
        "Length",
        durationText(format.containerDuration ?? format.duration),
      ),
      ...fact(
        "Recorded or made",
        phoneDate(own("quicktime.creationdate")) ||
          momentText(format.creationTime),
      ),
      ...fact("Device", device),
      ...fact(
        "Software",
        own("quicktime.software") || format.tool || common.encodedBy,
      ),
      ...fact("Place", placeText),
      ...fact("Container", format.container),
      ...fact("Data rate", rateText(format.overallBitrate ?? format.bitrate)),
    ]),
    ...video.flatMap(({ codecName, codecId, bitrate, ...track }, index) => {
      const sides = [track.video?.pixelWidth, track.video?.pixelHeight];
      if (phone.turned) sides.reverse();
      return section(video.length > 1 ? `Picture ${index + 1}` : "Picture", [
        ...fact("Size", sides[0] && sides[1] && `${sides.join(" × ")} pixels`),
        ...fact(
          "Frames per second",
          track.video?.frameRate && Number(track.video.frameRate.toFixed(2)),
        ),
        ...fact("Format", formatText(codecName ?? codecId)),
        ...fact("Data rate", rateText(bitrate)),
        ...fact("Language", languageOf(track.language)),
      ]);
    }),
    ...audio.flatMap(({ codecName, codecId, bitrate, ...track }, index) => {
      const { channels, samplingFrequency, bitDepth } = track.audio ?? {};
      return section(audio.length > 1 ? `Sound ${index + 1}` : "Sound", [
        ...fact("Format", formatText(codecName ?? codecId)),
        ...fact(
          "Channels",
          channels && (CHANNELS[channels] ?? `${channels} channels`),
        ),
        ...fact(
          "Sample rate",
          samplingFrequency && `${formatCount(samplingFrequency)} Hz`,
        ),
        ...fact("Bits per sample", track.lossless ? bitDepth : undefined),
        ...fact("Data rate", rateText(bitrate)),
        ...fact("Quality", track.lossless ? "Lossless" : ""),
        ...fact("Language", languageOf(track.language)),
      ]);
    }),
    ...section(
      "Subtitles",
      subtitles.flatMap(({ name, language }, index) =>
        fact(
          `Subtitles ${index + 1}`,
          name || languageOf(language) || "Without a name",
        ),
      ),
    ),
  ];
  const notes: Note[] = [];
  if (placeText)
    notes.push({
      kind: "place",
      title: "Where it was recorded",
      detail: placeText,
    });
  if (device)
    notes.push({ kind: "device", title: "Recorded with", detail: device });
  return {
    type: format.container && `${video.length ? "Video" : "Audio"} file`,
    sections,
    notes,
    place: phone.place,
    cover: coverOf(common.picture?.[0]),
  };
};

/** Kinds of files whose readers the library loads only when they are needed. */
const READERS = [
  "audio/mpeg",
  "audio/mp4",
  "audio/flac",
  "audio/ogg",
  "audio/wav",
  "audio/aiff",
  "audio/ape",
  "video/x-matroska",
  "video/x-msvideo",
  "video/x-ms-asf",
];

/** Loads all readers ahead of time by handing them empty files, so that the tool also works offline. */
export const loadReaders = async (): Promise<void> => {
  // An empty tag in front, since the reader for tags of MP3 files is loaded only when there is one.
  const empty = new Uint8Array(64);
  empty.set([0x49, 0x44, 0x33, 4]);
  await Promise.allSettled([
    parseBlob(new Blob([empty], { type: "audio/mpeg" })),
    ...READERS.map((type) =>
      parseBlob(new Blob([new Uint8Array(64)], { type })),
    ),
  ]);
};
