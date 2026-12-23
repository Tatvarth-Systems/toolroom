import { PDFName } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument, type OutputFile } from "../_kit/document";
import { makePdf } from "../_kit/fixtures";
import { makeDraft } from "../_kit/sample-checks";
import { flattenPdf, surveyPdf } from "./logic";

/** Counts what is left on the pages of a result. */
const survey = ({ data }: OutputFile) =>
  surveyPdf({ source: { file: new Blob([data]) } });

describe("flattenPdf", () => {
  it("counts fields, comments and links", async () => {
    expect(await survey(await makeDraft())).toEqual({
      fields: 3,
      comments: 3,
      notes: 3,
      unseen: 0,
      signatures: 0,
      links: 1,
    });
  });

  it("draws fields and comments onto the page and keeps links", async () => {
    const { data } = await makeDraft();
    const [made] = await flattenPdf({
      source: { file: new Blob([data]) },
      fields: [],
      withComments: true,
      name: "a.pdf",
    });
    expect(await survey(made)).toMatchObject({
      fields: 0,
      comments: 0,
      links: 1,
    });
    const document = await openDocument({ file: new Blob([made.data]) });
    expect(document.catalog.has(PDFName.of("AcroForm"))).toBe(false);
  });

  it("leaves the kind that wasn't chosen", async () => {
    const { data } = await makeDraft();
    const source = { file: new Blob([data]) };
    const [fields] = await flattenPdf({
      source,
      fields: [],
      withComments: false,
      name: "a.pdf",
    });
    expect(await survey(fields)).toMatchObject({ fields: 0, comments: 3 });
    const [comments] = await flattenPdf({
      source,
      withComments: true,
      name: "a.pdf",
    });
    expect(await survey(comments)).toMatchObject({ fields: 3, comments: 0 });
  });

  it("keeps a comment that has no picture, since it would vanish", async () => {
    const document = await makePdf({ pages: 1 });
    const { context } = document;
    document.getPage(0).node.addAnnot(
      context.register(
        context.obj({
          Type: "Annot",
          Subtype: "Highlight",
          Rect: [10, 10, 50, 50],
        }),
      ),
    );
    const [made] = await flattenPdf({
      source: { file: new Blob([await document.save()]) },
      withComments: true,
      name: "a.pdf",
    });
    expect(await survey(made)).toMatchObject({ comments: 1, unseen: 1 });
  });
});
