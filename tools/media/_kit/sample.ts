import {
  AudioSample,
  AudioSampleSource,
  BufferTarget,
  canEncodeAudio,
  canEncodeVideo,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
  WavOutputFormat,
  WebMOutputFormat,
} from "mediabunny";

const RATE = 44100;
/** Hertz of a short tune, one note for each half second. The last one fades into a pause. */
const TUNE = [262, 330, 392, 523, 440, 392, 330, 294, 262];
/** Half seconds from one start of the tune to the next. */
const PHRASE = 12;
const NOTE = 0.5;
const FRAMES = 30;

/** Plays the tune with a soft, bell-like sound. */
const playTune = (seconds: number): Float32Array =>
  Float32Array.from({ length: Math.round(seconds * RATE) }, (_, index) => {
    const time = index / RATE;
    const inPhrase = time % (PHRASE * NOTE);
    const note = Math.min(Math.floor(inPhrase / NOTE), TUNE.length - 1);
    const since = inPhrase - note * NOTE;
    const angle = 2 * Math.PI * TUNE[note] * since;
    const loud = Math.min(1, since / 0.01) * Math.exp(-since * 5);
    return 0.4 * loud * (Math.sin(angle) + 0.3 * Math.sin(2 * angle));
  });

/** Draws one moment of the sample video: a sun that crosses hills, with the time. */
const drawScene = (
  context: OffscreenCanvasRenderingContext2D,
  time: number,
  seconds: number,
) => {
  const { width, height } = context.canvas;
  const share = time / seconds;
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, `hsl(${210 - 30 * share} 70% 60%)`);
  sky.addColorStop(1, `hsl(${40 - 20 * share} 90% 80%)`);
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);
  context.fillStyle = "#fff3c4";
  context.beginPath();
  context.arc(
    width * (0.1 + 0.8 * share),
    height * (0.6 - 0.4 * Math.sin(Math.PI * share)),
    height * 0.09,
    0,
    2 * Math.PI,
  );
  context.fill();
  for (const [index, color] of ["#5b8c5a", "#3f6f4a"].entries()) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, height);
    for (let x = 0; x <= width; x += 10)
      context.lineTo(
        x,
        height * (0.68 + 0.12 * index) +
          Math.sin(x / (90 + 60 * index) + index * 2 + share) * height * 0.06,
      );
    context.lineTo(width, height);
    context.fill();
  }
  context.fillStyle = "#ffffff";
  context.font = `600 ${height * 0.09}px sans-serif`;
  context.fillText(`${time.toFixed(1)} s`, width * 0.05, height * 0.92);
};

/** Makes a short recording or video, so that a tool can be tried without looking for a file. */
export const makeSample = async ({
  kind,
}: {
  kind: "audio" | "video";
}): Promise<File> => {
  const seconds = 12;
  const target = new BufferTarget();
  const size = { width: 1280, height: 720 };
  const isMp4 =
    kind === "video" &&
    (await canEncodeVideo("avc", size)) &&
    (await canEncodeAudio("aac"));
  const output = new Output({
    format:
      kind === "audio"
        ? new WavOutputFormat()
        : isMp4
          ? new Mp4OutputFormat({ fastStart: "in-memory" })
          : new WebMOutputFormat(),
    target,
  });
  const sound = new AudioSampleSource(
    kind === "audio"
      ? { codec: "pcm-s16" }
      : {
          codec: isMp4 ? "aac" : "opus",
          quality: new Quality({ bitrate: 128000 }),
        },
  );
  const canvas = new OffscreenCanvas(size.width, size.height);
  const picture =
    kind === "video"
      ? new CanvasSource(canvas, {
          codec: isMp4 ? "avc" : "vp8",
          quality: new Quality({ quality: "medium" }),
          keyFrameInterval: 2,
        })
      : undefined;
  if (picture) output.addVideoTrack(picture, { frameRate: FRAMES });
  output.addAudioTrack(sound);
  await output.start();
  const context = canvas.getContext("2d")!;
  // Sound and picture are written side by side, or each would wait for the other.
  const playing = sound.add(
    new AudioSample({
      data: playTune(seconds),
      format: "f32-planar",
      numberOfChannels: 1,
      sampleRate: RATE,
      timestamp: 0,
    }),
  );
  for (let frame = 0; picture && frame < seconds * FRAMES; frame += 1) {
    drawScene(context, frame / FRAMES, seconds);
    await picture.add(frame / FRAMES, 1 / FRAMES);
  }
  await playing;
  await output.finalize();
  const extension = kind === "audio" ? "wav" : isMp4 ? "mp4" : "webm";
  return new File(
    [target.buffer!],
    `${kind === "audio" ? "tune" : "sunrise"}.${extension}`,
    {
      type: kind === "audio" ? "audio/wav" : isMp4 ? "video/mp4" : "video/webm",
    },
  );
};
