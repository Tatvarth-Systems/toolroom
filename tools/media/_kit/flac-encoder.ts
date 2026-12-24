import { registerFlacEncoder } from "@mediabunny/flac-encoder";

/** The encoder starts from a file of this site, because the security policy allows no other workers. */
const WORKER = "/media/flac-encoder.js";

/** Teaches the engine to write FLAC. */
export const addFlacEncoder = () => {
  (globalThis as Record<symbol, unknown>)[
    Symbol.for("@mediabunny/flac-encoder:workerUrl")
  ] = WORKER;
  registerFlacEncoder();
};
