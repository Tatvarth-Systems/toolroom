import { describe, expect, it } from "vitest";

import { openOffice } from "./office";
import { EMU, findPictures, findUses, listPages } from "./office-pictures";
import {
  sampleDocument,
  samplePresentation,
  sampleWorkbook,
} from "./office-sample";
import { scaleOf, shrinkOffice } from "./shrink-office";
import type { PlacedFile } from "./types";
import { parseXml } from "./xml";
import { makeZip } from "./zip-write";

/** Packs parts as an Office file. */
const pack = async (parts: readonly PlacedFile[], name: string) =>
  new File(
    [(await makeZip({ files: parts, name, compress: true })).data],
    name,
  );
/** Makes a stand-in for a picture. */
const picture = (size: number, type = "image/jpeg") =>
  new Blob([new Uint8Array(size).map((_, index) => (index * 7919) >> 3)], {
    type,
  });

describe("openOffice", () => {
  it("tells the programs apart", async () => {
    const files = [
      await pack(sampleDocument([]), "a.docx"),
      await pack(samplePresentation([picture(9)]), "a.pptx"),
      await pack(sampleWorkbook(), "a.xlsx"),
    ];
    expect(
      await Promise.all(
        files.map(async (file) => (await openOffice(file)).kind),
      ),
    ).toEqual(["word", "powerpoint", "excel"]);
  });

  it("explains what it can't open", async () => {
    const ole = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
    const locked = [
      ...ole,
      0,
      ...[..."EncryptedPackage"].flatMap((sign) => [sign.charCodeAt(0), 0]),
    ];
    await expect(
      openOffice(new Blob([Uint8Array.from(locked)])),
    ).rejects.toThrow(/password/);
    await expect(openOffice(new Blob([Uint8Array.from(ole)]))).rejects.toThrow(
      /before 2007/,
    );
    await expect(openOffice(new Blob(["hello"]))).rejects.toThrow(
      /isn't a Word/,
    );
    await expect(
      openOffice(
        await pack(
          [{ path: "a.txt", file: new File(["a"], "a.txt") }],
          "a.zip",
        ),
      ),
    ).rejects.toThrow(/isn't a Word/);
  });

  it("saves an unchanged file with the same content", async () => {
    const parts = sampleDocument([picture(50)]);
    const file = await pack(parts, "a.docx");
    const made = await (await openOffice(file)).save("b.docx");
    const again = await openOffice(made.data);
    for (const { path, file: part } of parts)
      expect(await (await again.read(path.toLowerCase())).text()).toBe(
        await part.text(),
      );
  });

  it("leaves out parts that nothing leads to any more, and signatures", async () => {
    const file = await pack(
      [
        ...sampleDocument([picture(50)]),
        { path: "_xmlsignatures/origin.sigs", file: new File([], "o") },
        { path: "word/odd.bin", file: new File(["kept"], "odd.bin") },
      ],
      "a.docx",
    );
    const office = await openOffice(file);
    expect(office.signed).toBe(true);
    office.unlink(({ type }) => type === "comments");
    const made = await office.save("b.docx");
    const again = await openOffice(made.data);
    expect(again.signed).toBe(false);
    expect(again.parts()).not.toContain("word/comments.xml");
    expect(again.parts()).toContain("word/odd.bin");
    const list = await (await again.read("[content_types].xml")).text();
    expect(list).not.toContain("comments");
  });
});

describe("findUses", () => {
  /** Finds the first picture in some XML. */
  const first = (xml: string) => findUses(parseXml(xml), "a")[0].use;
  const blip = '<a:blip r:embed="r1"/>';

  it("reads the frame, the crop and the scale of groups", () => {
    const use = first(
      `<p:grpSp><p:grpSpPr><a:xfrm><a:ext cx="200" cy="300"/><a:chExt cx="100" cy="100"/></a:xfrm></p:grpSpPr><p:pic><p:blipFill>${blip}<a:srcRect l="25000" r="25000"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:ext cx="10" cy="20"/></a:xfrm></p:spPr></p:pic></p:grpSp>`,
    );
    expect(use.frame).toEqual({ width: 20, height: 60 });
    expect(use.crop).toEqual({ left: 0.25, top: 0, right: 0.25, bottom: 0 });
  });

  it("counts a filling that is larger than its shape", () => {
    const use = first(
      `<p:sp><p:spPr><a:xfrm><a:ext cx="100" cy="100"/></a:xfrm><a:blipFill>${blip}<a:stretch><a:fillRect l="-50000" r="-50000"/></a:stretch></a:blipFill></p:spPr></p:sp>`,
    );
    expect(use.frame).toEqual({ width: 200, height: 100 });
  });

  it("knows backgrounds and patterns", () => {
    expect(first(`<p:bg><a:blipFill>${blip}</a:blipFill></p:bg>`).frame).toBe(
      undefined,
    );
    expect(
      first(`<p:bg><a:blipFill>${blip}<a:tile/></a:blipFill></p:bg>`).tiled,
    ).toBe(true);
  });
});

describe("scaleOf", () => {
  const crop = { left: 0, top: 0, right: 0, bottom: 0 };
  const use = { from: "a", crop, tiled: false };

  it("keeps enough pixels for the largest place", () => {
    const small = { ...use, frame: { width: 2 * EMU, height: EMU } };
    const large = { ...use, frame: { width: 4 * EMU, height: 2 * EMU } };
    expect(
      scaleOf({ key: "", uses: [small, large] }, 100, 0, false)(800, 400),
    ).toBe(0.5);
    const cropped = { ...large, crop: { ...crop, left: 0.5 } };
    expect(scaleOf({ key: "", uses: [cropped] }, 100, 0, false)(800, 400)).toBe(
      1,
    );
  });

  it("fills the page when the size isn't known, and leaves patterns alone", () => {
    expect(
      scaleOf({ key: "", uses: [use] }, 100, 10 * EMU, false)(4000, 2000),
    ).toBe(0.25);
    expect(
      scaleOf({ key: "", uses: [{ ...use, tiled: true }] }, 1, 1, false)(9, 9),
    ).toBe(1);
  });
});

describe("shrinkOffice", () => {
  const options = { level: "screen", cut: false } as const;

  it("puts smaller pictures in, also under a new ending", async () => {
    const file = await pack(
      samplePresentation([picture(90_000), picture(80_000, "image/png")]),
      "Trip.pptx",
    );
    const result = await shrinkOffice(file, options, async () => ({
      data: picture(5000),
      ending: "jpg",
    }));
    expect(result).toMatchObject({
      name: "Trip-smaller.pptx",
      changed: 2,
      pictures: 2,
    });
    expect(result.data.size).toBeLessThan(30_000);
    expect(result.shares.pictures).toBe(10_000);
    const office = await openOffice(result.data);
    expect(office.parts().filter((key) => /media/.test(key))).toEqual([
      "ppt/media/image1.jpg",
      "ppt/media/image2.jpg",
    ]);
    const { pictures } = await findPictures(office);
    expect(pictures.map(({ uses }) => uses.length)).toEqual([2, 1]);
    expect((await listPages(office)).map(({ name }) => name)).toEqual([
      "Slide 1",
      "Slide 2",
      "Slide 3",
    ]);
  });

  it("gives back the original when nothing can be saved", async () => {
    const file = await pack(sampleDocument([picture(100)]), "a.docx");
    const best = await shrinkOffice(file, options, async () => undefined);
    const again = new File([best.data], "a.docx");
    const result = await shrinkOffice(again, options, async () => undefined);
    expect(result.data).toBe(again);
    expect(result.changed).toBe(0);
  });

  it("cuts off hidden edges only on request, and takes out the crop", async () => {
    const parts = samplePresentation([picture(9000)], ["One"]);
    const slide = parts.find(({ path }) => path.endsWith("slide1.xml"))!;
    slide.file = new File(
      [
        (await slide.file.text()).replace(
          "<a:stretch>",
          '<a:srcRect l="10000" b="20000"/><a:stretch>',
        ),
      ],
      "slide1.xml",
    );
    const file = await pack(parts, "a.pptx");
    /** Shrinks the file and gives the crop that was asked for, and the slide. */
    const run = async (cut: boolean) => {
      let asked: unknown;
      const { data } = await shrinkOffice(
        file,
        { level: "email", cut },
        async (_, { crop }) => {
          asked = crop;
          return { data: picture(100), ending: "jpg" };
        },
      );
      const office = await openOffice(data);
      return {
        asked,
        slide: await (await office.read("ppt/slides/slide1.xml")).text(),
      };
    };
    expect((await run(false)).slide).toContain('l="10000"');
    const cut = await run(true);
    expect(cut.asked).toEqual({ left: 0.1, top: 0, right: 0, bottom: 0.2 });
    expect(cut.slide).toContain("<a:srcRect/>");
  });
});
