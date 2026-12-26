import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

import { createZip } from "@/tools/data/_table/zip";

import { splitZip } from "../zip-splitter/logic";
import { DOUBTFUL_PASSWORD, explainProblem, WRONG_PASSWORD } from "./problems";
import type { PlacedFile } from "./types";
import { listZip, unpackZip } from "./zip-read";
import { makeZip, rewriteZip, type Lock } from "./zip-write";

const folder = mkdtempSync(join(tmpdir(), "toolroom-zip-"));
afterAll(() => rmSync(folder, { recursive: true, force: true }));

/** Makes a file in a place. */
const place = (path: string, content: BlobPart): PlacedFile => ({
  path,
  file: new File([content], path.split("/").pop()!, {
    lastModified: new Date(2024, 4, 6, 7, 8, 10).getTime(),
  }),
});

/** Makes bytes that can't be compressed. */
const noise = (length: number, seed = 1): Uint8Array<ArrayBuffer> => {
  let state = seed;
  return Uint8Array.from({ length }, () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state >> 16;
  });
};

const FILES = [
  place("Trip/notes.txt", "hello ".repeat(5000)),
  place("Trip/दिन 1/फोटो.bin", noise(3000)),
  place("empty.txt", ""),
];

const AES: Lock = { password: "s3cret é", method: "aes", hideNames: false };
const OLD: Lock = { password: "s3cret", method: "old", hideNames: false };

/** Packs the test files. */
const pack = (lock?: Lock) =>
  makeZip({ files: FILES, name: "a.zip", compress: true, lock });

/** Reads the text of every file in a ZIP. */
const texts = async (file: Blob, password?: string) => {
  const { entries } = await listZip({ file });
  const made = await unpackZip({
    source: { file, password },
    indexes: entries.map(({ index }) => index),
  });
  return Promise.all(made.map(({ data }) => data.text()));
};

const ORIGINAL = await Promise.all(FILES.map(({ file }) => file.text()));

/** Tries something that fails and gives what the visitor is told. */
const complaint = (work: Promise<unknown>): Promise<string> =>
  work.then(() => "no error", explainProblem);

describe("makeZip and unpackZip", () => {
  it("keeps contents, folders, names and dates", async () => {
    const { data } = await pack();
    const { entries } = await listZip({ file: data });
    expect(entries.map(({ path }) => path)).toEqual(
      FILES.map(({ path }) => path),
    );
    expect(entries[0].modified).toBe(FILES[0].file.lastModified);
    expect(entries[0].packed).toBeLessThan(1000);
    expect(entries.some(({ locked, renamed }) => locked || renamed)).toBe(
      false,
    );
    expect(await texts(data)).toEqual(ORIGINAL);
  });

  it.each([AES, OLD])("locks and opens with $method", async (lock) => {
    const { data } = await pack(lock);
    const { entries } = await listZip({ file: data });
    expect(entries[0].locked).toBe(true);
    expect(await texts(data, lock.password)).toEqual(ORIGINAL);
    // The old encryption lets 1 of 256 wrong passwords through its first check, and every ZIP is locked anew.
    expect(
      lock === OLD ? [WRONG_PASSWORD, DOUBTFUL_PASSWORD] : [WRONG_PASSWORD],
    ).toContain(await complaint(texts(data, "wrong")));
    expect(await complaint(texts(data))).toMatch(/locked/);
  });

  it("hides names in an inner ZIP", async () => {
    const { data } = await pack({ ...AES, hideNames: true });
    const { entries } = await listZip({ file: data });
    expect(entries.map(({ path }) => path)).toEqual(["files.zip"]);
    const [inner] = await unpackZip({
      source: { file: data, password: AES.password },
      indexes: [0],
    });
    expect(await texts(inner.data)).toEqual(ORIGINAL);
  });

  it("explains files that aren't ZIPs and ones that were cut off", async () => {
    const { data } = await pack();
    expect(
      await complaint(listZip({ file: new Blob(["just text here"]) })),
    ).toMatch(/isn't a complete ZIP/);
    expect(
      await complaint(listZip({ file: data.slice(0, data.size - 60) })),
    ).toMatch(/isn't a complete ZIP/);
  });

  it("notices damaged data", async () => {
    const bytes = new Uint8Array(
      createZip([{ name: "a.bin", data: noise(500) }]),
    );
    bytes[200] ^= 0xff;
    expect(await complaint(texts(new Blob([bytes])))).toMatch(/damaged/);
  });

  it("keeps files inside the target folder", async () => {
    const zip = new Blob([
      new Uint8Array(
        createZip([
          { name: "../../evil.txt", data: "a" },
          { name: "C:\\Windows\\x.txt", data: "b" },
        ]),
      ),
    ]);
    const { entries } = await listZip({ file: zip });
    expect(entries.map(({ path }) => path)).toEqual([
      "evil.txt",
      "Windows/x.txt",
    ]);
    expect(entries.every(({ renamed }) => renamed)).toBe(true);
  });
});

describe("rewriteZip", () => {
  it("takes passwords off, adds them and changes them", async () => {
    for (const from of [undefined, AES, OLD])
      for (const to of [undefined, AES, OLD]) {
        const { data } = await rewriteZip({
          source: { file: (await pack(from)).data, password: from?.password },
          name: "b.zip",
          lock: to,
        });
        const { entries } = await listZip({ file: data });
        expect(entries[0].locked).toBe(Boolean(to));
        expect(await texts(data, to?.password)).toEqual(ORIGINAL);
      }
  });

  it("keeps only the chosen entries", async () => {
    const { data } = await rewriteZip({
      source: { file: (await pack()).data },
      name: "b.zip",
      indexes: [2],
    });
    expect((await listZip({ file: data })).entries).toHaveLength(1);
  });

  it("refuses a wrong password", async () => {
    for (const lock of [AES, OLD])
      expect([WRONG_PASSWORD, DOUBTFUL_PASSWORD]).toContain(
        await complaint(
          rewriteZip({
            source: { file: (await pack(lock)).data, password: "no" },
            name: "b.zip",
          }),
        ),
      );
  });

  it("blames the password, even when the old encryption lets a wrong one through", async () => {
    const file = (await pack(OLD)).data;
    const seen = new Set<string>();
    // 1 of 256 passes the first check, so among 4,000 there is one for certain.
    for (let tries = 0; tries < 4000 && seen.size < 2; tries += 1)
      seen.add(
        await complaint(
          rewriteZip({
            source: { file, password: `wrong ${tries}` },
            name: "b.zip",
          }),
        ),
      );
    expect([...seen].sort()).toEqual(
      [WRONG_PASSWORD, DOUBTFUL_PASSWORD].sort(),
    );
  });
});

describe("splitZip", () => {
  const many = Array.from({ length: 12 }, (_, i) =>
    place(`p/${i}.jpg`, noise(9000, i + 1)),
  );

  it.each([true, false])(
    "stays below the limit, in order: %s",
    async (keepOrder) => {
      const { files, leftOut } = await splitZip({
        from: { files: [...many, place("big.jpg", noise(60_000))] },
        name: "photos",
        limit: 40_000,
        keepOrder,
      });
      expect(leftOut.map(({ path }) => path)).toEqual(["big.jpg"]);
      expect(files.map(({ name }) => name)).toEqual([
        "photos-1-of-3.zip",
        "photos-2-of-3.zip",
        "photos-3-of-3.zip",
      ]);
      expect(files.every(({ data }) => data.size <= 40_000)).toBe(true);
      const all = (
        await Promise.all(files.map(({ data }) => texts(data)))
      ).flat();
      expect(all.length).toBe(12);
    },
  );

  it.each([AES, OLD])(
    "keeps the $method password of a locked ZIP",
    async (lock) => {
      const { data } = await pack(lock);
      const { files, leftOut } = await splitZip({
        from: { zip: data },
        name: "x",
        limit: 3800,
        keepOrder: true,
      });
      expect(leftOut).toEqual([]);
      expect(files.length).toBeGreaterThan(1);
      const all = await Promise.all(
        files.map((file) => texts(file.data, lock.password)),
      );
      expect(all.flat()).toEqual(ORIGINAL);
    },
  );
});

describe.runIf(process.platform === "darwin")("other programs", () => {
  it("can open what is made here", async () => {
    const plain = join(folder, "plain.zip");
    const old = join(folder, "old.zip");
    writeFileSync(plain, Buffer.from(await (await pack()).data.arrayBuffer()));
    writeFileSync(old, Buffer.from(await (await pack(OLD)).data.arrayBuffer()));
    execFileSync("/usr/bin/unzip", ["-t", plain]);
    execFileSync("/usr/bin/unzip", ["-P", OLD.password, "-t", old]);
    const out = join(folder, "out");
    execFileSync("/usr/bin/ditto", ["-x", "-k", plain, out]);
    expect(readFileSync(join(out, "Trip/notes.txt"), "utf8")).toBe(ORIGINAL[0]);
  });

  it("make ZIPs that open here", async () => {
    const from = join(folder, "from");
    mkdirSync(join(from, "दिन"), { recursive: true });
    writeFileSync(join(from, "दिन", "a.txt"), "one");
    writeFileSync(join(from, "b.txt"), "two");
    const locked = join(folder, "made.zip");
    execFileSync("/usr/bin/zip", ["-r", "-P", "pw", locked, "."], {
      cwd: from,
    });
    expect(
      (await texts(new Blob([readFileSync(locked)]), "pw")).sort(),
    ).toEqual(["one", "two"]);
    const dittoed = join(folder, "ditto.zip");
    execFileSync("/usr/bin/ditto", ["-c", "-k", from, dittoed]);
    const { entries } = await listZip({
      file: new Blob([readFileSync(dittoed)]),
    });
    expect(entries.map(({ path }) => path.normalize("NFC"))).toContain(
      "दिन/a.txt".normalize("NFC"),
    );
  });
});
