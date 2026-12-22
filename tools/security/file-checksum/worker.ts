import { toHex } from "@/tools/developer/_kit/bytes";
import { createHasher } from "@/tools/developer/_kit/hashing";

import type { ChecksumName, Checksums } from "./logic";

export type HashRequest = { file: File; types: readonly ChecksumName[] };
export type HashReply =
  | { state: "progress"; done: number }
  | { state: "finished"; checksums: Checksums }
  | { state: "failed" };

/** Bytes read at a time, so a file larger than the device's memory still works. */
const CHUNK = 4 * 1024 * 1024;

/** Sends one reply to the page. */
const reply = (message: HashReply) => postMessage(message);

/** Reads a file piece by piece and feeds every chosen checksum in one pass. */
const hashFile = async ({ file, types }: HashRequest) => {
  try {
    const hashers = types.map((type) => ({ type, hasher: createHasher(type) }));
    for (let start = 0; start < file.size; start += CHUNK) {
      const bytes = new Uint8Array(
        await file.slice(start, start + CHUNK).arrayBuffer(),
      );
      for (const { hasher } of hashers) hasher.update(bytes);
      reply({ state: "progress", done: start + bytes.length });
    }
    reply({
      state: "finished",
      checksums: Object.fromEntries(
        hashers.map(({ type, hasher }) => [type, toHex(hasher.digest())]),
      ),
    });
  } catch {
    reply({ state: "failed" });
  }
};

addEventListener("message", (event: MessageEvent<HashRequest>) => {
  void hashFile(event.data);
});
