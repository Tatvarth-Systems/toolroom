import { once } from "@/tools/image/_kit/once";

import {
  SPEECH_MODEL,
  SPEECH_PROGRAM_BYTES,
  SPEECH_VERSION,
  speechPieces,
} from "./speech-files";

/** What turns speech into text: the program that runs the model, and the files of the model by name. */
export type SpeechEngine = { program: Blob; files: Record<string, Blob> };

/** Languages that passed our test. Others gave too many mistakes. */
export const SPEECH_LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "pt", label: "Portuguese" },
  { value: "de", label: "German (more mistakes)" },
] as const;

export type SpeechLanguage = (typeof SPEECH_LANGUAGES)[number]["value"];

const TOTAL =
  SPEECH_PROGRAM_BYTES +
  SPEECH_MODEL.files.reduce((sum, { bytes }) => sum + bytes, 0);

/** Size to tell visitors before they start. */
export const SPEECH_SIZE = `${Math.round(TOTAL / 1e6)} MB`;

let progress: ((done: number, total: number) => void) | undefined;

const load = once(async (): Promise<SpeechEngine> => {
  let loaded = 0;
  const control = new AbortController();
  /** Loads one file from this site. */
  const fetchFile = async (path: string): Promise<Blob> => {
    const answer = await fetch(`/speech/${path}?v=${SPEECH_VERSION}`, {
      signal: control.signal,
    });
    if (!answer.ok || !answer.body) throw new Error("not loaded");
    const reader = answer.body.getReader();
    const parts: BlobPart[] = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return new Blob(parts);
      parts.push(value);
      loaded += value.length;
      progress?.(Math.min(TOTAL, loaded), TOTAL);
    }
  };
  /** Loads a file of the model and puts its pieces together. */
  const fetchModel = async (name: string, bytes: number) => {
    const file = new Blob(
      await Promise.all(speechPieces(name, bytes).map(fetchFile)),
    );
    if (file.size !== bytes) throw new Error("incomplete");
    return [name, file] as const;
  };
  try {
    const [program, files] = await Promise.all([
      fetchFile("ort.wasm"),
      Promise.all(
        SPEECH_MODEL.files.map(({ name, bytes }) => fetchModel(name, bytes)),
      ),
      // The worker starts these two itself, then from the cache of the browser.
      fetchFile("transformers.js"),
      fetchFile("ort.mjs"),
    ]);
    return { program, files: Object.fromEntries(files) };
  } catch (problem) {
    // One file is no use without the others, and its progress would look like a new try.
    control.abort();
    progress = undefined;
    throw problem;
  }
});

/** Loads what turns speech into text, once per visit. */
export const loadSpeech = (
  onProgress: (done: number, total: number) => void,
): Promise<SpeechEngine> => {
  progress = onProgress;
  return load().catch(() => {
    throw new Error(
      "The speech model couldn't be loaded. Check your connection and try again.",
    );
  });
};
