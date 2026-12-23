import type { InferenceSession } from "onnxruntime-web";

import { makeCanvas, shrinkInSteps } from "./canvas";
import { ENGINE_VERSION, type Engine } from "./engine";
import { once } from "./once";
import { decodePicture } from "./open";
import { Problem } from "./problems";
import type { Size } from "./size-plan";

/** Tells for each dot of a small copy of a photo how much it belongs to a person. */
export type Matte = Size & { data: Blob };

type Runtime = typeof import("onnxruntime-web");

/** Served as it was published, apart from the other scripts, because it brings its own loader. */
const RUNTIME = `/cutout/ort.mjs?v=${ENGINE_VERSION}`;

let engine: Engine | undefined;

const start = once(
  async (): Promise<{ runtime: Runtime; session: InferenceSession }> => {
    const [runtime, program, model] = await Promise.all([
      import(/* turbopackIgnore: true */ RUNTIME) as Promise<Runtime>,
      engine!.program.arrayBuffer(),
      engine!.model.arrayBuffer(),
    ]);
    // Several threads need headers that this site doesn't send.
    runtime.env.wasm.numThreads = 1;
    runtime.env.wasm.wasmBinary = program;
    const session = await runtime.InferenceSession.create(
      new Uint8Array(model),
      { executionProviders: ["wasm"] },
    );
    return { runtime, session };
  },
);

/** Side the model was trained on. */
const SHORT = 512;
/** Longest side it is given, so that very long pictures don't fill the memory. */
const LONG = 1536;

/** Works out the size in which the model sees a photo. Sides have to be a multiple of 32. */
export const matteSize = ({ width, height }: Size): Size => {
  const scale = Math.min(
    SHORT / Math.min(width, height),
    LONG / Math.max(width, height),
  );
  /** Rounds to what the model takes. */
  const fit = (side: number) =>
    Math.max(1, Math.round((side * scale) / 32)) * 32;
  return { width: fit(width), height: fit(height) };
};

/** Finds the people in a photo. */
export const findPerson = async (input: {
  file: Blob;
  page?: number;
  engine: Engine;
}): Promise<Matte> => {
  const { bitmap } = await decodePicture(input.file, input.page);
  const size = matteSize(bitmap);
  const { width, height } = size;
  const { context } = makeCanvas(size);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(
    shrinkInSteps(bitmap, width / bitmap.width),
    0,
    0,
    width,
    height,
  );
  bitmap.close();
  const { data } = context.getImageData(0, 0, width, height);
  // The model takes all red values first, then green and blue, each from -1 to 1.
  const count = width * height;
  const values = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1)
    for (let c = 0; c < 3; c += 1)
      values[c * count + i] = data[i * 4 + c] / 127.5 - 1;

  engine = input.engine;
  const { runtime, session } = await start().catch((problem: unknown) => {
    console.error(problem);
    throw new Problem(
      "The program that finds people couldn't start in this browser. Update the browser, or try another one.",
    );
  });
  const answer = await session.run({
    [session.inputNames[0]]: new runtime.Tensor("float32", values, [
      1,
      3,
      height,
      width,
    ]),
  });
  const shares = answer[session.outputNames[0]].data as Float32Array;
  const matte = new Uint8Array(count);
  let sum = 0;
  for (let i = 0; i < count; i += 1) {
    const share = Math.min(1, Math.max(0, shares[i]));
    matte[i] = Math.round(share * 255);
    sum += share;
  }
  if (sum < count * 0.002)
    throw new Problem(
      "No person was found in this picture. For logos, products and drawings, use the Transparent Background Maker.",
    );
  return { ...size, data: new Blob([matte]) };
};
