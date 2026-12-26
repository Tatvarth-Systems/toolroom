import type { Size } from "@/tools/image/_kit/size-plan";

import { videoFormat, type VideoKind } from "./video-formats";

/** Kinds of recordings, best first. Which ones work depends on the browser. */
const SOUND_TYPES = [
  "audio/webm;codecs=opus",
  "audio/mp4;codecs=mp4a.40.2",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];
const PICTURE_TYPES: Partial<Record<VideoKind, readonly string[]>> = {
  mp4: [
    // With this kind, the picture may change its size, as a window does while it is recorded.
    "video/mp4;codecs=avc3.640028,mp4a.40.2",
    "video/mp4;codecs=avc3.42E01F,mp4a.40.2",
    "video/mp4;codecs=avc1.640028,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
    "video/mp4",
  ],
  webm: ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus"],
};

/** Finds a kind of recording that this browser can write. */
const findType = (types: readonly string[]): string | undefined =>
  types.find((type) => MediaRecorder.isTypeSupported(type));

/** Names the kinds of video this browser can record. */
export const recordableKinds = () =>
  (["mp4", "webm"] as const)
    .filter((kind) => findType(PICTURE_TYPES[kind]!))
    .map((kind) => ({ value: kind, label: videoFormat(kind).name }));

/** Chooses bits a second for the picture. Text on a screen needs more than browsers take by themselves. */
export const pictureBits = (
  width: number,
  height: number,
  frameRate: number,
): number =>
  Math.round(
    Math.min(
      24e6,
      // Twice the frames need far less than twice the data, because they differ less.
      Math.max(1.5e6, width * height * 3 * Math.sqrt(frameRate / 30)),
    ),
  );

/** A finished recording, as the browser wrote it. */
export type Recording = {
  file: File;
  /** Length in seconds, without pauses. */
  seconds: number;
  /** Whether it broke off by itself. */
  isBroken: boolean;
  /** Largest size of the picture, only when the size changed on the way. */
  uneven?: Size;
};

/** Names a recording after its moment, such as "screen-2026-12-25-1430". */
export const nameByTime = (what: string, now: Date): string => {
  /** Writes two digits. */
  const two = (value: number) => String(value).padStart(2, "0");
  return `${what}-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}${two(now.getSeconds())}`;
};

/** Records a stream from now on. */
export const startRecorder = (
  stream: MediaStream,
  stem: string,
  kind: VideoKind | undefined,
  onDone: (recording: Recording) => void,
) => {
  const [picture] = stream.getVideoTracks();
  const {
    width = 1280,
    height = 720,
    frameRate = 30,
  } = picture?.getSettings() ?? {};
  const mimeType = findType(
    picture ? (PICTURE_TYPES[kind ?? "mp4"] ?? []) : SOUND_TYPES,
  );
  const recorder = new MediaRecorder(stream, {
    mimeType,
    audioBitsPerSecond: 192_000,
    ...(picture && {
      videoBitsPerSecond: pictureBits(width, height, frameRate),
    }),
  });
  const pieces: Blob[] = [];
  let before = 0;
  let since = performance.now();
  let isBroken = false;
  const sizes = new Map<string, Size>();
  /** Notes the size that the picture has now. */
  const noteSize = () => {
    const now = picture?.getSettings();
    if (now?.width && now.height)
      sizes.set(`${now.width}x${now.height}`, {
        width: now.width,
        height: now.height,
      });
  };
  /** Counts the seconds so far, without pauses. */
  const seconds = () =>
    (before +
      (recorder.state === "recording" ? performance.now() - since : 0)) /
    1000;
  /** Ends the recording; the file follows a moment later. */
  const stop = () => {
    if (recorder.state === "inactive") return;
    before = seconds() * 1000;
    recorder.stop();
  };
  recorder.ondataavailable = ({ data }) => {
    if (data.size) pieces.push(data);
    noteSize();
  };
  recorder.onerror = () => {
    isBroken = true;
    stop();
  };
  recorder.onstop = () => {
    // When the browser ends it, nobody has counted the last stretch yet.
    if (!before) before = performance.now() - since;
    const type = recorder.mimeType.split(";")[0];
    onDone({
      file: new File(pieces, `${stem}.${type.split("/")[1]}`, { type }),
      seconds: before / 1000,
      isBroken,
      uneven:
        sizes.size > 1
          ? [...sizes.values()].reduce((most, size) =>
              size.width * size.height > most.width * most.height ? size : most,
            )
          : undefined,
    });
  };
  // The picture may end while the microphone goes on, for example with the browser's own Stop button.
  picture?.addEventListener("ended", stop);
  // In pieces, so that a long recording doesn't have to be held in one.
  noteSize();
  recorder.start(1000);
  return {
    seconds,
    stop,
    pause: () => {
      before = seconds() * 1000;
      recorder.pause();
    },
    resume: () => {
      since = performance.now();
      recorder.resume();
    },
    /** Ends it without a file, because the page is left. */
    drop: () => {
      recorder.onstop = null;
      stop();
    },
  };
};
