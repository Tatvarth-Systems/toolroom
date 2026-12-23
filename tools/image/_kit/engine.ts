import { once } from "./once";

/** What finds people in photos: the program that runs the model, and the model itself. */
export type Engine = { program: Blob; model: Blob };

/** Version of the program. It is part of the address, so that its two files always fit together. */
export const ENGINE_VERSION = "1.31.1";

/** Bytes of the two files, for showing how far the loading is. */
export const ENGINE_BYTES = { program: 14_848_852, model: 12_984_781 };

const TOTAL = ENGINE_BYTES.program + ENGINE_BYTES.model;

/** Size to tell visitors before they start. */
export const ENGINE_SIZE = `${Math.round(TOTAL / 1e6)} MB`;

let progress: ((share: number) => void) | undefined;

/** Loads both files, piece by piece, so that the page can show how far it is. */
const load = once(async (): Promise<Engine> => {
  let loaded = 0;
  const control = new AbortController();
  /** Loads one file. */
  const fetchFile = async (address: string): Promise<Blob> => {
    const answer = await fetch(address, { signal: control.signal });
    if (!answer.ok || !answer.body) throw new Error("not loaded");
    const reader = answer.body.getReader();
    const parts: BlobPart[] = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return new Blob(parts);
      parts.push(value);
      loaded += value.length;
      progress?.(Math.min(1, loaded / TOTAL));
    }
  };
  const [program, model] = await Promise.all([
    fetchFile(`/cutout/ort.wasm?v=${ENGINE_VERSION}`),
    fetchFile("/cutout/modnet.onnx"),
  ]).catch((problem: unknown) => {
    // One file is no use without the other, and its progress would look like a new try.
    control.abort();
    progress = undefined;
    throw problem;
  });
  return { program, model };
});

/** Loads what finds people, once per visit. */
export const loadEngine = (
  onProgress: (share: number) => void,
): Promise<Engine> => {
  progress = onProgress;
  return load().catch(() => {
    throw new Error(
      "The program that finds people couldn't be loaded. Check your connection and try again.",
    );
  });
};
