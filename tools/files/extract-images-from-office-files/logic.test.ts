import { describe, expect, it } from "vitest";

import { sampleDocument, samplePresentation } from "../_kit/office-sample";
import type { PlacedFile } from "../_kit/types";
import { makeZip } from "../_kit/zip-write";
import { extractPictures } from "./extract";
import { describePlaces, kindOf } from "./logic";

/** Packs parts as an Office file. */
const pack = async (files: readonly PlacedFile[], name: string) =>
  new File([(await makeZip({ files, name, compress: true })).data], name);
const jpg = new Blob(["one"], { type: "image/jpeg" });
const png = new Blob(["two"], { type: "image/png" });

describe("extractPictures", () => {
  it("names pictures after their slide and lists every place", async () => {
    const file = await pack(samplePresentation([jpg, png]), "Trip.pptx");
    const { found, failed } = await extractPictures({ files: [file] });
    expect(failed).toEqual([]);
    expect(found.map(({ path, places }) => [path, places])).toEqual([
      ["Slide 1 - 01.jpg", ["Slide 1", "Slide 3"]],
      ["Slide 2 - 01.png", ["Slide 2"]],
    ]);
    expect(await found[1].file.text()).toBe("two");
    expect(found[0].file.type).toBe("image/jpeg");
  });

  it("keeps several files apart and goes on after a bad one", async () => {
    const { found, failed } = await extractPictures({
      files: [
        await pack(sampleDocument([jpg, png]), "a.docx"),
        new File(["x"], "b.docx"),
      ],
    });
    expect(found.map(({ path }) => path)).toEqual([
      "a/Document - 01.jpg",
      "a/Document - 02.png",
    ]);
    expect(failed).toHaveLength(1);
  });

  it("reads files from LibreOffice", async () => {
    /** Makes a part. */
    const part = (path: string, text: string) => ({
      path,
      file: new File([text], path),
    });
    const file = await pack(
      [
        part("mimetype", "application/vnd.oasis.opendocument.text"),
        part("content.xml", "<a/>"),
        part("Pictures/1.png", "p"),
      ],
      "a.odt",
    );
    const { found } = await extractPictures({ files: [file] });
    expect(found.map(({ path }) => path)).toEqual(["Picture - 01.png"]);
  });
});

describe("helpers", () => {
  it("sort by kind and shorten places", () => {
    expect(["a.emf", "a.mp4", "a.png", "a.svg"].map(kindOf)).toEqual([
      "drawing",
      "media",
      "picture",
      "picture",
    ]);
    expect(describePlaces(["a", "b", "c"])).toBe("a, b, c");
    expect(describePlaces(["a", "b", "c", "d"])).toBe("a, b and 2 more");
  });
});
