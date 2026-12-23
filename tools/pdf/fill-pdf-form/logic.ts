import {
  PDFBool,
  PDFDict,
  PDFHexString,
  PDFRef,
  PDFStream,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { rearrange } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Report,
  type Source,
} from "../_kit/document";
import { flattenFields } from "../_kit/flatten";
import { readNumbers } from "../_kit/functions";
import { readNumber } from "../_kit/stream-data";
import { name, readArray, readDict, readStructure } from "../_kit/structure";
import { createMarker, type Supplies } from "../_marks/draw-marks";
import type { Mark } from "../_marks/marks";

export type FillInput = {
  source: Source;
  fields: readonly ({ id: string; isChanged: boolean } & (
    | {
        kind: "text";
        value: string | readonly string[];
        /** For lists: the places of the chosen entries. */
        indices?: readonly number[];
        marks: readonly Mark[];
      }
    | {
        kind: "button";
        isOn: boolean;
        /** How it looks off and on, for files that don't say. */
        looks: readonly [readonly Mark[], readonly Mark[]];
      }
  ))[];
  /** Turns the fields into plain text, so that nobody changes them. */
  isLocked: boolean;
  name: string;
};

/** Reads the name that pdf.js gives an object. */
const toRef = (id: string): PDFRef | undefined => {
  const [, number, generation] = id.match(/^(\d+)R(\d*)$/) ?? [];
  return number
    ? PDFRef.of(Number(number), Number(generation || 0))
    : undefined;
};

/** Finds the field that a place on a page belongs to; they can be one object. */
const fieldOf = (widget: PDFDict): PDFDict => {
  const seen = new Set([widget]);
  let dict = widget;
  while (!dict.has(name("T"))) {
    const parent = readDict(dict, "Parent");
    if (!parent || seen.has(parent)) return widget;
    seen.add(parent);
    dict = parent;
  }
  return dict;
};

/** Finds the name of the state in which a button is on. */
const onState = (widget: PDFDict): string | undefined =>
  readDict(readDict(widget, "AP"), "N")
    ?.keys()
    .map((key) => key.decodeText())
    .find((key) => key !== "Off");

/** Whether a place has a picture of its content. */
const hasPicture = (widget: PDFDict): boolean =>
  readDict(widget, "AP")?.lookup(name("N")) instanceof PDFStream;

/** Writes answers into a form, with pictures of them that every program shows alike. */
export const fillForm = async (
  { source, fields, isLocked, name: fileName }: FillInput,
  report?: Report,
  supplies?: Supplies,
): Promise<OutputFile[]> => {
  const structure = readStructure(await openDocument(source));
  const { document } = structure;
  const { context, catalog } = document;
  const form = readDict(catalog, "AcroForm");
  const needsPictures = form?.lookup(name("NeedAppearances")) === PDFBool.True;
  const { makeForm } = createMarker(document, {}, supplies);

  /** Draws the content of a place, turned the way the place is. */
  const draw = async (widget: PDFDict, marks: readonly Mark[]) => {
    const [x0 = 0, y0 = 0, x1 = 0, y1 = 0] = readNumbers(
      readArray(widget, "Rect"),
    );
    const [width, height] = [Math.abs(x1 - x0), Math.abs(y1 - y0)];
    const turn =
      ((readNumber(readDict(widget, "MK") ?? widget, "R", 0) % 360) + 360) %
      360;
    const ref = await makeForm(
      marks,
      turn % 180 ? { width: height, height: width } : { width, height },
    );
    const matrix = {
      90: [0, 1, -1, 0, width, 0],
      180: [-1, 0, 0, -1, width, height],
      270: [0, -1, 1, 0, 0, height],
    }[turn];
    if (matrix)
      (context.lookup(ref) as PDFStream).dict.set(
        name("Matrix"),
        context.obj(matrix),
      );
    return ref;
  };

  /** Turns an answer into what the file stores. */
  const toValue = (value: string | readonly string[]): PDFObject => {
    if (typeof value === "string")
      // Line breaks are stored as in old typewriters.
      return PDFHexString.fromText(value.replace(/\n/g, "\r"));
    return value.length === 1
      ? PDFHexString.fromText(value[0])
      : context.obj(value.map((entry) => PDFHexString.fromText(entry)));
  };

  /** Finds the place that an answer is for. */
  const placeOf = (id: string): PDFDict | undefined => {
    const ref = toRef(id);
    const dict = ref && context.lookup(ref);
    return dict instanceof PDFDict ? dict : undefined;
  };

  // The buttons of a field depend on each other, so all of them are written when one has changed.
  const changed = new Set(
    fields.flatMap(({ id, kind, isChanged }) => {
      const widget = kind === "button" && isChanged && placeOf(id);
      return widget ? [fieldOf(widget)] : [];
    }),
  );
  const states = new Map<PDFDict, string>();
  for (const [index, answer] of fields.entries()) {
    report?.(index, fields.length);
    const widget = placeOf(answer.id);
    if (!widget) continue;
    const field = fieldOf(widget);

    if (answer.kind === "text") {
      if (answer.isChanged) {
        field.set(name("V"), toValue(answer.value));
        // Formatted text would be shown instead of the new answer.
        field.delete(name("RV"));
        if (answer.indices?.length)
          field.set(name("I"), context.obj([...answer.indices]));
        else field.delete(name("I"));
      }
      if (answer.isChanged || needsPictures || !hasPicture(widget))
        widget.set(
          name("AP"),
          context.obj({ N: await draw(widget, answer.marks) }),
        );
      continue;
    }

    let state = onState(widget);
    if (!state) {
      state = `Choice${index + 1}`;
      const [off, on] = answer.looks;
      widget.set(
        name("AP"),
        context.obj({
          N: {
            Off: await draw(widget, off),
            [state]: await draw(widget, on),
          },
        }),
      );
    } else if (!changed.has(field)) continue;
    widget.set(name("AS"), name(answer.isOn ? state : "Off"));
    if (answer.isOn) states.set(field, state);
    else if (!states.has(field)) states.set(field, "Off");
  }
  for (const [field, state] of states) field.set(name("V"), name(state));

  // The answers have pictures now, and the second copy of the form that some files hold is out of date.
  form?.delete(name("NeedAppearances"));
  form?.delete(name("XFA"));
  rearrange(
    structure,
    structure.pages.map((_, page) => ({ page })),
  );
  if (isLocked) flattenFields(structure);
  return [{ name: fileName, data: await saveDocument(document) }];
};
