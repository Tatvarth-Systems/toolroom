import { afterEach, describe, expect, it, vi } from "vitest";

import { loadEngine } from "./engine";

/** Answers with a file of a few bytes that arrives after a moment, unless the request is stopped. */
const slowFile = (signal?: AbortSignal | null): Response =>
  new Response(
    new ReadableStream({
      start: (stream) => {
        const timer = setTimeout(() => {
          stream.enqueue(new Uint8Array(1000));
          stream.close();
        }, 20);
        signal?.addEventListener("abort", () => {
          clearTimeout(timer);
          stream.error(new Error("stopped"));
        });
      },
    }),
  );

afterEach(() => vi.unstubAllGlobals());

describe("loadEngine", () => {
  it("reports nothing after a failure, and loads on the next try", async () => {
    let isBroken = true;
    vi.stubGlobal("fetch", async (address: string, init?: RequestInit) => {
      if (isBroken && address.includes("modnet"))
        throw new TypeError("Failed to fetch");
      return slowFile(init?.signal);
    });
    const onProgress = vi.fn();
    await expect(loadEngine(onProgress)).rejects.toThrow(
      "Check your connection",
    );
    await new Promise((done) => setTimeout(done, 60));
    expect(onProgress).not.toHaveBeenCalled();

    isBroken = false;
    const { program, model } = await loadEngine(onProgress);
    expect([program.size, model.size]).toEqual([1000, 1000]);
    expect(onProgress).toHaveBeenCalledTimes(2);
  });
});
