import { describe, expect, it } from "vitest";

import { openDocument, type OutputFile } from "../_kit/document";
import { makeFile, makePdf, pageTexts } from "../_kit/fixtures";
import { readPacket, writePacket } from "../_kit/xmp";
import { inspectPdf } from "../pdf-inspector/logic";
import { checkPassword, isFree, NO_LIMITS, USUAL_LIMITS } from "./limits";
import { protectPdfs, type ProtectInput } from "./logic";

/** Protects one small file. */
const protect = async (settings: Omit<ProtectInput, "files">, file?: Blob) =>
  (
    await protectPdfs({
      files: [
        { source: { file: file ?? (await makeFile({ pages: 2 })) }, name: "a" },
      ],
      ...settings,
    })
  )[0];

/** Opens a result. */
const open = ({ data }: OutputFile, password?: string) =>
  openDocument({ file: new Blob([data]), password });

/** Reads how a result is locked. */
const lockOf = async ({ data }: OutputFile, password?: string) =>
  (await inspectPdf({ source: { file: new Blob([data]), password } })).lock;

describe("protectPdfs", () => {
  it("makes a file that only opens with its password", async () => {
    const file = await protect({ password: "open sesame" });
    await expect(open(file)).rejects.toThrow();
    await expect(open(file, "open sesam")).rejects.toThrow();
    expect(await pageTexts(await open(file, "open sesame"))).toEqual([
      "Page 1",
      "Page 2",
    ]);
    expect(await lockOf(file, "open sesame")).toMatchObject({
      method: "AES, 256 bits",
      isWeak: false,
      printing: "high",
      copying: true,
    });
    expect(new TextDecoder("latin1").decode(file.data)).not.toContain("Page 1");
  });

  it("accepts a password however its letters were typed", async () => {
    const file = await protect({ password: "cafe\u0301 ﬁn" });
    await expect(open(file, "caf\u00e9 fin")).resolves.toBeTruthy();
  });

  it("sets limits without asking for a password", async () => {
    const file = await protect({
      owner: "boss",
      limits: { ...USUAL_LIMITS, printing: "low" },
    });
    expect(await pageTexts(await open(file))).toEqual(["Page 1", "Page 2"]);
    expect(await lockOf(file)).toMatchObject({
      printing: "low",
      copying: false,
      changing: false,
      commenting: false,
      filling: true,
      assembling: false,
    });
    await expect(open(file, "boss")).resolves.toBeTruthy();
  });

  it("changes the password of a locked file", async () => {
    const old = await makeFile({ pages: 1, password: "old" });
    const [file] = await protectPdfs({
      files: [{ source: { file: old, password: "old" }, name: "a" }],
      password: "new",
    });
    await expect(open(file, "old")).rejects.toThrow();
    await expect(open(file, "new")).resolves.toBeTruthy();
  });

  it("takes back the claim to be an archive file, which can't be locked", async () => {
    const document = await makePdf({ pages: 1 });
    writePacket(
      document,
      '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="r"><rdf:Description pdfaid:part="2" pdfaid:conformance="B"><dc:title>Keep</dc:title></rdf:Description></rdf:RDF></x:xmpmeta>',
    );
    const file = await protect(
      { password: "x" },
      new Blob([await document.save()]),
    );
    const packet = readPacket(await open(file, "x"));
    expect(packet).toContain("Keep");
    expect(packet).not.toContain("pdfaid:part");
  });
});

describe("limits", () => {
  it("knows when nothing is limited", () => {
    expect(isFree(NO_LIMITS)).toBe(true);
    expect(isFree(USUAL_LIMITS)).toBe(false);
  });

  it("warns about long passwords and unusual letters", () => {
    expect(checkPassword("abc")).toEqual({});
    expect(checkPassword("ж").note).toBeTruthy();
    expect(checkPassword("x".repeat(128)).error).toBeTruthy();
  });
});
