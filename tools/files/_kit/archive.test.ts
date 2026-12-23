import { execFileSync } from "node:child_process";
import {
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it, vi } from "vitest";

import { listArchive, unpackArchive } from "./archive-read";
import { convertArchives, packArchive } from "./archive-write";
import { explainProblem, NEEDS_PASSWORD, WRONG_PASSWORD } from "./problems";
import type { PlacedFile } from "./types";
import { listZip } from "./zip-read";

// The website serves the engine as a file of its own; tests take the same one from the package.
vi.mock("./engine", async () => {
  const { default: factory } = await import("7z-wasm");
  return { startEngine: (output: object) => factory(output) };
});

const folder = mkdtempSync(join(tmpdir(), "toolroom-archive-"));
afterAll(() => rmSync(folder, { recursive: true, force: true }));

/** Opens a sample archive. */
const sample = (name: string) =>
  new File(
    [
      readFileSync(
        fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)),
      ),
    ],
    name,
  );

/** Runs the macOS or Linux tar program in the test folder. */
const tar = (...args: string[]) =>
  execFileSync("tar", args, {
    cwd: folder,
    env: { ...process.env, COPYFILE_DISABLE: "1" },
  });

/** Opens a file from the test folder. */
const onDisk = (name: string) =>
  new File([readFileSync(join(folder, name))], name);

const PLACED: PlacedFile[] = [
  ["Trip/notes.txt", "hello ".repeat(5000)],
  ["Trip/दिन 1/plan [a]*.txt", "plan"],
  ["Trip/.hidden", "x"],
  ["empty.txt", ""],
].map(([path, text]) => ({
  path,
  file: new File([text], path.split("/").pop()!, {
    lastModified: new Date(2024, 4, 6, 7, 8, 10).getTime(),
  }),
}));

/** Unpacks an archive into path → text. */
const texts = async (files: File[], password?: string) => {
  const { source } = await listArchive({ files, password });
  const { files: made, failed } = await unpackArchive({ source });
  return {
    failed,
    found: Object.fromEntries(
      await Promise.all(
        made.map(async ({ path, file }) => [path, await file.text()] as const),
      ),
    ),
  };
};
const EXPECTED = {
  "Trip/notes.txt": "hello ".repeat(5000),
  "Trip/दिन 1/plan [a]_.txt": "plan",
  "Trip/.hidden": "x",
  "empty.txt": "",
};

mkdirSync(join(folder, "box/दिन"), { recursive: true });
mkdirSync(join(folder, "box/void"));
writeFileSync(join(folder, "box/a.txt"), "hi\n");
writeFileSync(join(folder, "box/दिन/योजना.txt"), "plan");

describe("RAR", () => {
  it("reads RAR 4 and 5 with folders, solid data and other alphabets", async () => {
    expect((await listArchive({ files: [sample("rar.rar")] })).kind).toBe(
      "RAR 4",
    );
    const old = await listArchive({ files: [sample("rar.rar")] });
    expect(old.links).toBe(0);
    expect(old.entries.map(({ path }) => path)).toEqual([
      "test.txt",
      "testlink",
      "testdir/test.txt",
      "testdir",
      "testemptydir",
    ]);
    const solid = await unpackArchive({
      source: { files: [sample("rar5_multiple_files_solid.rar")] },
    });
    expect(solid.files.map(({ file }) => file.size)).toEqual([
      4096, 4096, 4096, 4096,
    ]);
    expect(
      Object.keys((await texts([sample("rar_unicode.rar")])).found),
    ).toContain("表だよ/漢字長いファイル名long-filename-in-漢字.txt");
    expect(
      Object.keys((await texts([sample("rar5_unicode.rar")])).found),
    ).toContain("👋🌎.txt");
  });

  it("takes out one file of a solid archive", async () => {
    const files = [sample("rar5_multiple_files_solid.rar")];
    const all = await unpackArchive({ source: { files } });
    const one = await unpackArchive({ source: { files }, indexes: [2] });
    expect(one.files.map(({ path }) => path)).toEqual(["test3.bin"]);
    expect(await one.files[0].file.bytes()).toEqual(
      await all.files[2].file.bytes(),
    );
  });

  it("joins parts and notices a missing one", async () => {
    const parts = [1, 2, 3].map((n) => sample(`parts.part${n}.rar`));
    const { found } = await texts(parts);
    expect(found["LibarchiveAddingTest.html"]).toHaveLength(20111);
    const alone = await listArchive({ files: [parts[0]] });
    expect(alone.alone).toBe(true);
    await expect(unpackArchive({ source: alone.source })).rejects.toThrow(
      /part of the archive is missing/,
    );
  });

  it.each(["rar4", "rar5"])(
    "handles passwords of %s for single files and for names",
    async (kind) => {
      const { found, failed } = await texts(
        [sample(`${kind}_encrypted.rar`)],
        "password",
      );
      expect(Object.keys(found)).toEqual(["a.txt", "b.txt", "c.txt"]);
      expect(failed).toEqual([{ name: "d.txt", reason: WRONG_PASSWORD }]);
      const hidden = sample(`${kind}_encrypted_filenames.rar`);
      await expect(listArchive({ files: [hidden] })).rejects.toThrow(
        NEEDS_PASSWORD,
      );
      await expect(
        listArchive({ files: [hidden], password: "no" }),
      ).rejects.toThrow(WRONG_PASSWORD);
      expect(
        (await listArchive({ files: [hidden], password: "password" })).entries
          .length,
      ).toBeGreaterThan(0);
    },
  );
});

describe("other archives", () => {
  it.each([
    ["box.7z", null, "7z"],
    ["t.tar", [], "TAR"],
    ["t.tar.gz", ["-z"], "TAR.GZ"],
    ["t.tgz", ["-z"], "TAR.GZ"],
    ["t.tar.bz2", ["-j"], "TAR.BZ2"],
    ["t.tar.xz", ["-J"], "TAR.XZ"],
  ])("reads %s made by tar", async (name, options, kind) => {
    // Only the tar of macOS can write 7z, so that one is a sample.
    if (options) tar(...options, "-cf", name, "box");
    const file = options ? onDisk(name) : sample(name);
    const listing = await listArchive({ files: [file] });
    expect(listing.kind).toBe(kind);
    expect(
      listing.entries.find(({ path }) => path === "box/void")?.folder,
    ).toBe(true);
    const { files, failed } = await unpackArchive({ source: listing.source });
    expect(failed).toEqual([]);
    expect(
      Object.fromEntries(
        await Promise.all(
          files.map(async ({ path, file }) => [path, await file.text()]),
        ),
      ),
    ).toEqual({ "box/a.txt": "hi\n", "box/दिन/योजना.txt": "plan" });
  });

  it("opens a single compressed file", async () => {
    const data = await new Response(
      new Blob(["one"]).stream().pipeThrough(new CompressionStream("gzip")),
    ).blob();
    const listing = await listArchive({
      files: [new File([data], "log.txt.gz")],
    });
    expect(listing.entries).toMatchObject([{ path: "log.txt", size: 3 }]);
    expect(
      await (
        await unpackArchive({ source: listing.source })
      ).files[0].file.text(),
    ).toBe("one");
  });

  it("leaves links out and tells files with the same path apart", async () => {
    mkdirSync(join(folder, "twice"));
    writeFileSync(join(folder, "twice/x.txt"), "first");
    symlinkSync("x.txt", join(folder, "twice/link"));
    tar("-cf", "twice.tar", "twice");
    writeFileSync(join(folder, "twice/x.txt"), "second one");
    tar("-rf", "twice.tar", "twice/x.txt");
    const files = [onDisk("twice.tar")];
    expect((await listArchive({ files })).links).toBe(1);
    expect((await texts(files)).found).toEqual({
      "twice/x.txt": "first",
      "twice/x (2).txt": "second one",
    });
  });

  it("gives a second name of the same file its content", async () => {
    const { source, links } = await listArchive({
      files: [sample("rar5_unicode.rar")],
    });
    expect(links).toBe(1);
    const { files } = await unpackArchive({ source, indexes: [1] });
    expect(files.map(({ path, file }) => [path, file.size])).toEqual([
      ["Ⓗⓐⓡⓓ Ⓛⓘⓝⓚ.txt", 13],
    ]);
    mkdirSync(join(folder, "pair"));
    writeFileSync(join(folder, "pair/a"), "same");
    linkSync(join(folder, "pair/a"), join(folder, "pair/b"));
    tar("-cf", "pair.tar", "pair");
    expect((await texts([onDisk("pair.tar")])).found).toEqual({
      "pair/a": "same",
      "pair/b": "same",
    });
  });

  it("explains files that are damaged or no archive", async () => {
    const cut = new File([sample("box.7z").slice(0, 100)], "cut.7z");
    for (const file of [
      cut,
      new File(["just text"], "a.rar"),
      new File([], "none.7z"),
    ])
      expect(
        explainProblem(
          await listArchive({ files: [file] }).catch((problem) => problem),
        ),
      ).toMatch(/isn't an archive that can be opened/);
  });
});

describe("making archives", () => {
  it.each(["zip", "7z", "tar.gz"] as const)(
    "packs %s so that it comes out the same",
    async (to) => {
      const made = await packArchive({
        files: PLACED,
        folders: ["Trip/void"],
        name: `m.${to}`,
        to,
      });
      const file = new File([made.data], made.name);
      const listing = await listArchive({ files: [file] });
      expect(
        listing.entries.some(
          ({ path, folder: isDir }) => isDir && path === "Trip/void",
        ),
      ).toBe(true);
      expect(
        listing.entries.find(({ path }) => path === "Trip/notes.txt")?.modified,
      ).toBe(PLACED[0].file.lastModified);
      expect((await texts([file])).found).toEqual(EXPECTED);
      writeFileSync(join(folder, made.name), await made.data.bytes());
      // GNU tar, the one on Linux, can't read 7z.
      if (to === "tar.gz" || (to === "7z" && process.platform === "darwin"))
        expect(tar("-tf", made.name).toString()).toContain("Trip/notes.txt");
    },
  );

  it("locks 7z together with its names", async () => {
    const made = await packArchive({
      files: PLACED,
      name: "m.7z",
      to: "7z",
      password: "gehéim x",
    });
    const file = new File([made.data], made.name);
    await expect(listArchive({ files: [file] })).rejects.toThrow(
      NEEDS_PASSWORD,
    );
    expect((await texts([file], "gehéim x")).found).toEqual(EXPECTED);
  });

  it("converts several archives and reports the ones that fail", async () => {
    const steps: number[] = [];
    const { made, failed } = await convertArchives(
      {
        archives: [
          { stem: "a", files: [sample("rar.rar")] },
          { stem: "a", files: [sample("rar5_unicode.rar")] },
          { stem: "bad", files: [new File(["nope"], "bad.rar")] },
          { stem: "c", files: [sample("rar5_encrypted.rar")] },
        ],
        password: "password",
        to: "zip",
      },
      (done, total) => steps.push(done / total),
    );
    expect(made.map(({ name }) => name)).toEqual([
      "a.zip",
      "a (2).zip",
      "c.zip",
    ]);
    expect(failed.map(({ name }) => name)).toEqual(["bad.rar", "c › d.txt"]);
    expect(
      (await listZip({ file: made[0].data })).entries.map(({ path }) => path),
    ).toContain("testemptydir");
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
  });
});
