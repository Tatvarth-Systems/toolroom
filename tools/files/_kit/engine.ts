import type { SevenZipModule, SevenZipModuleFactory } from "7z-wasm";

import { once } from "@/tools/image/_kit/once";

/** 7-Zip stays a file of its own, exactly as its authors published it, which its license (LGPL) asks for. */
const ENGINE = "/7zip/7zz.es6.js";

const loadFactory = once(async () => {
  const { default: factory } = (await import(
    /* turbopackIgnore: true */ ENGINE
  )) as { default: SevenZipModuleFactory };
  return factory;
});

const loadBinary = once(async () => {
  const response = await fetch("/7zip/7zz.wasm");
  if (!response.ok) throw new Error("engine missing");
  return response.arrayBuffer();
});

/** Fetches 7-Zip, so that the first archive opens without a wait. */
export const warmUpEngine = async (): Promise<void> => {
  await Promise.all([loadFactory(), loadBinary()]);
};

/** Starts 7-Zip. It keeps settings between commands, so each command needs a new one. */
export const startEngine = async (output: {
  print: (line: string) => void;
  printErr: (line: string) => void;
}): Promise<SevenZipModule> => {
  const [factory, wasmBinary] = await Promise.all([
    loadFactory(),
    loadBinary(),
  ]);
  return factory({ wasmBinary, ...output });
};
