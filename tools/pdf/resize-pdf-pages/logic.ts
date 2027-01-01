import {
  PDFArray,
  PDFDict,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { pageToForm, write } from "../_kit/page-form";
import { boxFromView } from "../_kit/placement";
import { name, readArray, readStructure } from "../_kit/structure";
import type { NewPage } from "./plan";

export type ResizeInput = {
  source: Source;
  /** One entry for each page; undefined leaves it alone. */
  pages: readonly (NewPage | undefined)[];
  name: string;
};

/** Entries of links, comments and fields that hold places or lengths on the page. */
const PLACES = ["Rect", "QuadPoints", "L", "Vertices", "CL", "RD", "InkList"];

/** Multiplies all numbers in a list, also in lists inside it. */
const scaleNumbers = (
  context: PDFContext,
  array: PDFArray,
  scale: number,
): PDFArray => {
  const result = PDFArray.withContext(context);
  for (let index = 0; index < array.size(); index += 1) {
    const value = array.lookup(index);
    result.push(
      value instanceof PDFNumber
        ? PDFNumber.of(value.asNumber() * scale)
        : value instanceof PDFArray
          ? scaleNumbers(context, value, scale)
          : array.get(index),
    );
  }
  return result;
};

/** Ways to describe a place on a page that come with coordinates. */
const WITH_NUMBERS = /^(XYZ|FitH|FitV|FitR|FitBH|FitBV)$/;

/** Moves the targets of links and bookmarks along with the content they point to. */
const scaleTargets = (
  context: PDFContext,
  scales: ReadonlyMap<PDFRef, number>,
): void => {
  /** Looks for targets in one object and in what is directly inside it. */
  const visit = (object: PDFObject | undefined): void => {
    if (object instanceof PDFRawStream) visit(object.dict);
    else if (object instanceof PDFDict) object.values().forEach(visit);
    else if (object instanceof PDFArray) {
      const [page, kind] = [object.get(0), object.get(1)];
      const scale = page instanceof PDFRef ? scales.get(page) : undefined;
      if (
        !scale ||
        !(kind instanceof PDFName) ||
        !WITH_NUMBERS.test(kind.decodeText())
      ) {
        object.asArray().forEach(visit);
        return;
      }
      // The last number of XYZ is how far to zoom in, not a place.
      const last = kind === name("XYZ") ? 4 : object.size();
      for (let index = 2; index < Math.min(last, object.size()); index += 1) {
        const value = object.lookup(index);
        if (value instanceof PDFNumber)
          object.set(index, PDFNumber.of(value.asNumber() * scale));
      }
    }
  };
  for (const [, object] of context.enumerateIndirectObjects()) visit(object);
};

/** Changes the paper size of pages. Text stays text, and links, comments and form fields move along. */
export const resizePages = async (
  { source, pages, name: fileName }: ResizeInput,
  report?: Report,
): Promise<OutputFile[]> => {
  const document = await openDocument(source);
  const structure = readStructure(document);
  const { context, catalog } = document;
  const scales = new Map<PDFRef, number>();
  structure.pages.forEach((node, index) => {
    report?.(index, pages.length);
    const change = pages[index];
    if (!change) return;
    const { page, annotations } = node;
    const { view } = change;
    // Large drawings can have units of more than a point, which the wanted size already counts.
    const unit = page.node.lookup(name("UserUnit"));
    const scale =
      change.scale * (unit instanceof PDFNumber ? unit.asNumber() : 1);
    const crop = page.getCropBox();
    // Showing the page as a form keeps gradients and patterns in place, which a plain change of scale would shift.
    // It also hides what lies beyond the old edges, such as marks for the printer.
    const form = pageToForm(context, node);
    const code = `q ${write(scale, 0, 0, scale, 0, 0)} cm /P Do Q`;
    page.node.set(name("Resources"), context.obj({ XObject: { P: form } }));
    page.node.set(
      name("Contents"),
      context.register(context.flateStream(code)),
    );
    for (const { dict } of annotations) {
      if (scale === 1) break;
      for (const key of PLACES) {
        const value = readArray(dict, key);
        if (value) dict.set(name(key), scaleNumbers(context, value, scale));
      }
    }
    if (scale !== 1) scales.set(page.ref, scale);
    const box = boxFromView(
      {
        x: crop.x * scale,
        y: crop.y * scale,
        width: crop.width * scale,
        height: crop.height * scale,
      },
      page.getRotation().angle,
      view,
    );
    page.setMediaBox(box.x, box.y, box.width, box.height);
    page.setCropBox(box.x, box.y, box.width, box.height);
    for (const key of ["BleedBox", "TrimBox", "ArtBox", "UserUnit", "Thumb"])
      page.node.delete(name(key));
  });
  if (scales.size) scaleTargets(context, scales);
  // The tags for screen readers point into the old page code.
  for (const key of ["StructTreeRoot", "MarkInfo"]) catalog.delete(name(key));
  return [{ name: fileName, data: await saveDocument(document) }];
};
