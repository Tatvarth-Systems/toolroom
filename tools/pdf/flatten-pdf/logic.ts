import { PDFBool } from "@cantoo/pdf-lib";

import { readAppearances } from "../_kit/appearances";
import { keepPages } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { flatten, flattenFields } from "../_kit/flatten";
import {
  name,
  readDict,
  readName,
  readStructure,
  readText,
  type Annotation,
  type Structure,
} from "../_kit/structure";
import type { Supplies } from "../_marks/draw-marks";
import { fillForm, type FillInput } from "../fill-pdf-form/logic";

/** What lies on the pages and could still be changed. */
export type Survey = {
  fields: number;
  comments: number;
  /** Comments with words that only show when the comment is opened. */
  notes: number;
  /** Comments that hold no picture of themselves, so there is nothing to draw. */
  unseen: number;
  signatures: number;
  links: number;
};

export type FlattenInput = {
  source: Source;
  /** Answers with their pictures, or nothing to leave the fields as they are. */
  fields?: FillInput["fields"];
  withComments: boolean;
  name: string;
};

/** Kinds of annotations that aren't comments. Films and files can't become part of a page. */
const OTHERS = new Set([
  "Widget",
  "Link",
  "Popup",
  "FileAttachment",
  "Movie",
  "Sound",
  "Screen",
  "RichMedia",
  "3D",
]);

/** Kinds of comments whose words are printed on the page anyway. */
const OPEN_KINDS = new Set(["FreeText", "Stamp"]);

/** Whether something is a comment, a drawing or a mark that someone put on the page. */
const isComment = ({ kind }: Annotation): boolean =>
  !OTHERS.has(kind ?? "Link");

/** Whether a comment holds a picture of itself. */
const isDrawable = (structure: Structure, annotation: Annotation): boolean =>
  readAppearances(structure.document.context, [annotation]).length > 0;

/** Counts what lies on the pages of a file. */
export const surveyPdf = async ({
  source,
}: {
  source: Source;
}): Promise<Survey> => {
  const structure = readStructure(await openDocument(source));
  const all = structure.pages.flatMap(({ annotations }) => annotations);
  const comments = all.filter(isComment);
  /** Says whether a field is for a digital signature. */
  const isSignature = ({ dict }: Annotation) =>
    (readName(dict, "FT") ??
      (readDict(dict, "Parent") &&
        readName(readDict(dict, "Parent")!, "FT"))) === "Sig";
  const widgets = all.filter(({ kind }) => kind === "Widget");
  return {
    fields: widgets.length,
    comments: comments.length,
    notes: comments.filter(
      ({ dict, kind }) =>
        !OPEN_KINDS.has(kind ?? "") &&
        readText(dict.lookup(name("Contents")))?.trim(),
    ).length,
    unseen: comments.filter((annotation) => !isDrawable(structure, annotation))
      .length,
    signatures: widgets.filter(isSignature).length,
    links: all.filter(({ kind }) => kind === "Link").length,
  };
};

/** Draws fields and comments onto the pages, so that they look the same everywhere and nobody can move or change them. */
export const flattenPdf = async (
  { source, fields, withComments, name: fileName }: FlattenInput,
  report?: Report,
  supplies?: Supplies,
): Promise<OutputFile[]> => {
  let current = source;
  if (fields) {
    // Some fields hold only their value. This gives each of them a picture first.
    const [filled] = await fillForm(
      { source, fields, isLocked: false, name: fileName },
      report,
      supplies,
    );
    current = { file: new Blob([filled.data]) };
  }
  const structure = readStructure(await openDocument(current));
  const document = keepPages(structure);
  if (fields) flattenFields(structure);
  if (withComments) {
    const drawable = new Set(
      structure.pages.flatMap(({ annotations }) =>
        annotations.filter(
          (annotation) =>
            isComment(annotation) && isDrawable(structure, annotation),
        ),
      ),
    );
    /** The window of a comment goes with the comment. */
    const isWindow = ({ kind, dict }: Annotation) =>
      kind === "Popup" &&
      [...drawable].some(
        (comment) => comment.dict === dict.lookup(name("Parent")),
      );
    flatten(
      structure,
      (annotation) => drawable.has(annotation) || isWindow(annotation),
    );
  }
  const form = readDict(document.catalog, "AcroForm");
  if (form?.lookup(name("NeedAppearances")) === PDFBool.True && fields)
    form.delete(name("NeedAppearances"));
  return [{ name: fileName, data: await saveDocument(document) }];
};
