/**
 * Gets what turns speech into text and puts it into public/speech. The model is fetched
 * in one fixed version from Hugging Face, checked against its SHA-256 sums, kept in
 * node_modules/.cache and cut into pieces that fit the file limit of Cloudflare. The program
 * comes from node_modules, unchanged. Runs before dev and build.
 * Output is gitignored.
 * Usage: node scripts/fetch-speech-model.mts [--optional]
 *   --optional   only warns when the model can't be fetched, for work without a connection
 */
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  SPEECH_MODEL,
  SPEECH_PIECE,
  SPEECH_PROGRAM_BYTES,
  SPEECH_VERSION,
  speechPieces,
} from "../tools/media/_kit/speech-files.ts";

const TRIES = 3;

const root = fileURLToPath(new URL("..", import.meta.url));
const target = join(root, "public", "speech");
const marker = join(target, "version.txt");
const cache = join(root, "node_modules", ".cache", "speech-model");

type ModelFile = (typeof SPEECH_MODEL.files)[number];

/** Tells whether these bytes are exactly the file that was chosen. */
const isRight = (data: Uint8Array, { sha256 }: ModelFile): boolean =>
  createHash("sha256").update(data).digest("hex") === sha256;

/** Gives a file of the model, from the cache or from its source. */
const getFile = async (file: ModelFile): Promise<Uint8Array> => {
  const kept = join(cache, file.sha256);
  if (existsSync(kept)) {
    const data = readFileSync(kept);
    if (isRight(data, file)) return data;
  }
  for (let count = 1; ; count += 1)
    try {
      const answer = await fetch(`${SPEECH_MODEL.source}${file.name}`);
      if (!answer.ok) throw new Error(`the server answered ${answer.status}`);
      const data = new Uint8Array(await answer.arrayBuffer());
      if (!isRight(data, file)) throw new Error("the checksum is wrong");
      mkdirSync(cache, { recursive: true });
      writeFileSync(kept, data);
      return data;
    } catch (problem) {
      if (count === TRIES)
        throw new Error(
          `Speech model: ${file.name} couldn't be fetched, ${(problem as Error).message}.`,
          { cause: problem },
        );
    }
};

/** Puts everything into public/speech. */
const build = async () => {
  const library = realpathSync(
    join(root, "node_modules", "@huggingface", "transformers"),
  );
  // The program has to be the version that the library was built with, so it is taken from beside it.
  const runtime = join(library, "..", "..", "onnxruntime-web", "dist");
  const program = readFileSync(join(runtime, "ort-wasm-simd-threaded.wasm"));
  if (program.length !== SPEECH_PROGRAM_BYTES)
    throw new Error(
      "Speech model: the program changed. Update SPEECH_PROGRAM_BYTES and SPEECH_VERSION in tools/media/_kit/speech-files.ts.",
    );
  const files = await Promise.all(
    SPEECH_MODEL.files.map(async (file) => ({
      file,
      data: await getFile(file),
    })),
  );
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  for (const { file, data } of files)
    speechPieces(file.name, file.bytes).forEach((name, index) => {
      const path = join(target, name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(
        path,
        data.subarray(index * SPEECH_PIECE, (index + 1) * SPEECH_PIECE),
      );
    });
  writeFileSync(join(target, "ort.wasm"), program);
  for (const [from, to] of [
    [join(runtime, "ort-wasm-simd-threaded.mjs"), "ort.mjs"],
    [join(library, "dist", "transformers.min.js"), "transformers.js"],
    [join(library, "LICENSE"), "APACHE-LICENSE.txt"],
    [join(root, "scripts", "speech-notice.txt"), "NOTICE.txt"],
  ] as const)
    cpSync(from, join(target, to));
  writeFileSync(marker, SPEECH_VERSION);
  console.log(`✓ Speech model: ${SPEECH_VERSION} → public/speech`);
};

if (existsSync(marker) && readFileSync(marker, "utf8") === SPEECH_VERSION)
  console.log(`✓ Speech model: ${SPEECH_VERSION} (unchanged)`);
else
  await build().catch((problem: Error) => {
    if (!process.argv.includes("--optional")) throw problem;
    console.warn(`! ${problem.message} The speech tools won't work.`);
  });
