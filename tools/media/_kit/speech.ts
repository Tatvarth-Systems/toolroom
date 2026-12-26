import { mix } from "./blocks";
import type { Cue } from "./cues";
import { Problem } from "./problems";
import { readSound } from "./read-sound";
import { createResampler } from "./resample";
import type { SpeechEngine, SpeechLanguage } from "./speech-engine";
import { SPEECH_VERSION } from "./speech-files";
import { listenThrough, SPEECH_RATE, toCues, type Word } from "./speech-parts";
import type { AudioSource, Report } from "./types";

/** Longest recording in hours. More would fill the memory of most devices. */
const LONGEST = 3;

/** The parts of the library that are used here. */
type Library = {
  env: {
    allowRemoteModels: boolean;
    allowLocalModels: boolean;
    localModelPath: string;
    useBrowserCache: boolean;
    useWasmCache: boolean;
    fetch: (address: string | URL) => Promise<Response>;
    backends: {
      onnx: {
        wasm: {
          numThreads: number;
          wasmBinary: ArrayBuffer;
          wasmPaths: { mjs: string };
        };
      };
    };
  };
  pipeline: (
    task: "automatic-speech-recognition",
    model: string,
    options: { device: "wasm"; dtype: "q8" },
  ) => Promise<
    (
      samples: Float32Array,
      options: Record<string, unknown>,
    ) => Promise<{
      chunks?: { text: string; timestamp: [number, number | null] }[];
    }>
  >;
};

/** Starts the model from files that are loaded already. */
const start = async ({ program, files }: SpeechEngine) => {
  const { env, pipeline } = (await import(
    /* turbopackIgnore: true */ `/speech/transformers.js?v=${SPEECH_VERSION}`
  )) as Library;
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = "/speech/";
  env.useBrowserCache = false;
  env.useWasmCache = false;
  // Everything the library asks for is at hand. Nothing else may be fetched.
  env.fetch = async (address) => {
    const [, name] = String(address).split("/speech/model/");
    const file = files[name];
    return file
      ? new Response(file, { headers: { "Content-Length": `${file.size}` } })
      : new Response(null, { status: 404 });
  };
  const { wasm } = env.backends.onnx;
  // Several threads need headers that this site doesn't send.
  wasm.numThreads = 1;
  wasm.wasmBinary = await program.arrayBuffer();
  wasm.wasmPaths = {
    mjs: new URL(`/speech/ort.mjs?v=${SPEECH_VERSION}`, location.origin).href,
  };
  return pipeline("automatic-speech-recognition", "model", {
    device: "wasm",
    dtype: "q8",
  });
};

/** Reads the sound of a file the way the model wants it: one channel at a low rate. */
const readVoice = async (source: AudioSource): Promise<Int16Array> => {
  const sound = await readSound(source);
  if (sound.duration > LONGEST * 3600)
    throw new Problem(
      `This recording is longer than ${LONGEST} hours. Cut it with the Audio Splitter first.`,
    );
  const samples = new Int16Array(
    Math.ceil(sound.duration * SPEECH_RATE) + SPEECH_RATE,
  );
  let length = 0;
  /** Keeps a piece in 16 bits, which halves the memory. */
  const keep = ([piece]: readonly Float32Array[]) => {
    const { length: count } = piece;
    for (let index = 0; index < count && length < samples.length; index += 1) {
      samples[length] = Math.max(-1, Math.min(1, piece[index])) * 32767;
      length += 1;
    }
  };
  const resampler = createResampler(sound.sampleRate, SPEECH_RATE, 1);
  for await (const block of sound.blocks) keep(resampler.push(mix(block, 1)));
  keep(resampler.finish());
  return samples.subarray(0, length);
};

/** Writes down what is said in a file, as subtitles. */
export const transcribe = async (
  {
    source,
    language,
    engine,
  }: { source: AudioSource; language: SpeechLanguage; engine: SpeechEngine },
  report?: Report,
): Promise<Cue[]> => {
  const samples = await readVoice(source);
  const ask = await start(engine).catch((problem: unknown) => {
    console.error(problem);
    throw new Problem(
      "The speech program couldn't start in this browser. Close other tabs, update the browser, or try a computer.",
    );
  });
  /** Listens to one piece. */
  const listen = async (
    piece: Float32Array,
    isStrict: boolean,
  ): Promise<Word[]> => {
    try {
      const { chunks = [] } = await ask(piece, {
        language,
        task: "transcribe",
        return_timestamps: "word",
        ...(isStrict && { no_repeat_ngram_size: 4, repetition_penalty: 1.1 }),
      });
      return chunks.map(({ text, timestamp: [from, to] }) => ({
        text,
        start: from,
        end: to ?? from + 0.3,
      }));
    } catch (problem) {
      // The library fails when the model hears no words at all.
      if (/token_ids/.test(String(problem))) return [];
      throw problem;
    }
  };
  const { words, starts } = await listenThrough(samples, listen, report);
  if (!words.length)
    throw new Problem(
      "No speech was found. The voice may be too quiet, or there is only music or noise.",
    );
  return toCues(words, starts);
};
