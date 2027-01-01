import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

import type { PlacedFile } from "../_kit/types";
import { listZip, unpackZip } from "../_kit/zip-read";
import { makeZip } from "../_kit/zip-write";
import { PARTIAL_FOLDER, repairZip } from "./logic";

const folder = mkdtempSync(join(tmpdir(), "toolroom-repair-"));
afterAll(() => rmSync(folder, { recursive: true, force: true }));

/** Text that compresses to a few kilobytes and is different everywhere. */
const long = Array.from({ length: 20000 }, (_, i) => `line ${i * 7919}`).join(
  "\n",
);
const FILES: PlacedFile[] = [
  ["box/a.txt", "hello"],
  ["box/दिन.txt", long],
  ["box/photo.jpg", "stored as it is ".repeat(500)],
  ["last.txt", long.slice(1000)],
].map(([path, text]) => ({ path, file: new File([text], path) }));

/** Packs the test files into a ZIP. */
const pack = async () =>
  new Uint8Array(
    await (
      await makeZip({
        files: FILES,
        folders: ["void"],
        name: "x.zip",
        compress: true,
      })
    ).data.arrayBuffer(),
  );

/** Repairs bytes. */
const repair = (bytes: Uint8Array<ArrayBuffer>) =>
  repairZip({ file: new File([bytes], "x.zip") });

/** Reads the rescued files as path → text. */
const texts = async (result: Awaited<ReturnType<typeof repairZip>>) => {
  const file = result.made!.data;
  const { entries } = await listZip({ file });
  const files = entries.filter(({ folder: isFolder }) => !isFolder);
  const made = await unpackZip({
    source: { file },
    indexes: files.map(({ index }) => index),
  });
  return Object.fromEntries(
    await Promise.all(
      files.map(
        async ({ path }, i) => [path, await made[i].data.text()] as const,
      ),
    ),
  );
};

/** Finds a text in bytes. */
const find = (bytes: Uint8Array, text: string, from = 0) =>
  Buffer.from(bytes.buffer).indexOf(text, from);

describe("repairZip", () => {
  it("says when nothing is wrong", async () => {
    const result = await repair(await pack());
    expect(result).toMatchObject({ healthy: true, partial: [], lost: [] });
    expect(result.good).toHaveLength(4);
  });

  it("rescues files of a ZIP without its table of contents", async () => {
    const bytes = await pack();
    const result = await repair(bytes.slice(0, find(bytes, "PK\u0001\u0002")));
    expect(result.healthy).toBe(false);
    expect(result.good).toEqual(FILES.map(({ path }) => path));
    expect((await texts(result))["box/दिन.txt"]).toBe(long);
    expect(result.made!.name).toBe("x-repaired.zip");
  });

  it("keeps the beginning of a file where the download stopped", async () => {
    const bytes = await pack();
    const start = find(bytes, "last.txt");
    const result = await repair(bytes.slice(0, start + 20000));
    expect(result.good).toHaveLength(3);
    expect(result.partial).toEqual([
      { name: "last.txt", reason: "The end is missing." },
    ]);
    const rescued = (await texts(result))[`${PARTIAL_FOLDER}/last.txt`];
    expect(rescued.length).toBeGreaterThan(10000);
    expect(long.slice(1000).startsWith(rescued)).toBe(true);
  });

  it("goes on behind a damaged place", async () => {
    const bytes = await pack();
    bytes.fill(
      0xff,
      find(bytes, "दिन.txt") + 9000,
      find(bytes, "दिन.txt") + 9100,
    );
    const result = await repair(bytes);
    expect(result.good).toEqual(["box/a.txt", "box/photo.jpg", "last.txt"]);
    expect(result.partial.map(({ name }) => name)).toEqual(["box/दिन.txt"]);
  });

  it("notices changed content and files whose start is gone", async () => {
    const bytes = await pack();
    bytes[find(bytes, "stored as it is") + 100] ^= 1;
    bytes.fill(0, find(bytes, "last.txt") - 30, find(bytes, "last.txt") + 8);
    const result = await repair(bytes);
    expect(result.partial).toEqual([
      { name: "box/photo.jpg", reason: "A part of its content changed." },
    ]);
    expect(result.lost).toEqual([
      { name: "last.txt", reason: "Its data isn't there." },
    ]);
  });

  it("reads ZIPs that store sizes behind the data, as streaming programs do", async () => {
    writeFileSync(join(folder, "a.txt"), long);
    const zip = execFileSync("sh", ["-c", "cat a.txt | zip -q - - | cat"], {
      cwd: folder,
      maxBuffer: 1e8,
    });
    const bytes = new Uint8Array(zip);
    expect((await repair(bytes)).healthy).toBe(true);
    const cut = await repair(bytes.slice(0, find(bytes, "PK\u0001\u0002")));
    expect(cut.good).toHaveLength(1);
    const half = await repair(bytes.slice(0, bytes.length / 2));
    expect(half.partial).toHaveLength(1);
  });

  it("rescues a stored ZIP inside a ZIP as one file", async () => {
    const inner = await pack();
    const outer = await makeZip({
      files: [{ path: "inner.zip", file: new File([inner], "inner.zip") }],
      name: "o.zip",
      compress: true,
    });
    const bytes = new Uint8Array(await outer.data.arrayBuffer());
    expect((await repair(bytes.slice(0, bytes.length - 80))).good).toEqual([
      "inner.zip",
    ]);
  });

  it("opens afterwards in other programs", async () => {
    const bytes = await pack();
    const result = await repair(
      bytes.slice(0, find(bytes, "last.txt") + 20000),
    );
    writeFileSync(
      join(folder, "r.zip"),
      new Uint8Array(await result.made!.data.arrayBuffer()),
    );
    expect(
      execFileSync("unzip", ["-tq", "r.zip"], { cwd: folder }).toString(),
    ).toMatch(/No errors/);
    expect(readFileSync(join(folder, "r.zip")).length).toBeGreaterThan(1000);
  });

  it("doesn't take other files or locked ones for rescued", async () => {
    await expect(repair(new Uint8Array(5000))).rejects.toThrow(
      /No files were found/,
    );
    const locked = await makeZip({
      files: FILES,
      name: "l.zip",
      compress: true,
      lock: { password: "x", method: "aes", hideNames: false },
    });
    const result = await repair(
      new Uint8Array(await locked.data.arrayBuffer()),
    );
    expect(result.made).toBeUndefined();
    expect(result.unchecked[0].reason).toMatch(/password/);
  });
});
