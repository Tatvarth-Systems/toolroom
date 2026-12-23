import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { ENGINE_BYTES, ENGINE_VERSION } from "./engine";
import { matteSize } from "./person";

describe("finding people", () => {
  it("knows the version and size of the files it loads", () => {
    const folder = "node_modules/onnxruntime-web";
    const { version } = JSON.parse(
      readFileSync(`${folder}/package.json`, "utf8"),
    ) as { version: string };
    expect(version).toBe(ENGINE_VERSION);
    expect({
      program: statSync(`${folder}/dist/ort-wasm-simd-threaded.wasm`).size,
      model: statSync("assets/models/modnet/modnet-fp16.onnx").size,
    }).toEqual(ENGINE_BYTES);
  });

  it("gives the model sizes it can take", () => {
    expect(matteSize({ width: 3000, height: 4000 })).toEqual({
      width: 512,
      height: 672,
    });
    expect(matteSize({ width: 100, height: 100 })).toEqual({
      width: 512,
      height: 512,
    });
    expect(matteSize({ width: 9000, height: 500 })).toEqual({
      width: 1536,
      height: 96,
    });
    expect(matteSize({ width: 9000, height: 5 }).height).toBe(32);
  });
});
