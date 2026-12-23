import { PDFDocument, PDFName, StandardFonts } from "@cantoo/pdf-lib";
import { beforeAll, describe, expect, it } from "vitest";

import { makeForm } from "../_kit/sample-papers";
import { testSupplies } from "../_marks/test-supplies";
import { countFields, firstAnswers, press, toFields } from "./answers";
import { layOutText, type FieldLook } from "./layout";
import { fillForm } from "./logic";
import { toWidget, type Widget } from "./read-fields";

/** Counts half the size for each letter. */
const measure = (text: string, { size }: { size: number }) =>
  text.length * size * 0.5;

const LOOK: FieldLook = {
  font: "sans",
  size: 0,
  color: "#000000",
  align: "start",
  thickness: 1,
};

describe("layOutText", () => {
  it("shrinks a long answer until it fits", () => {
    const room = { width: 100, height: 24 };
    expect(layOutText("short", LOOK, room, measure).size).toBe(14);
    const long = layOutText("a".repeat(30), LOOK, room, measure);
    expect(long).toMatchObject({ size: 6, fits: true });
    expect(layOutText("a".repeat(90), LOOK, room, measure)).toMatchObject({
      size: 4,
      fits: false,
    });
  });

  it("breaks lines in a tall field", () => {
    const { marks } = layOutText(
      "one two three",
      { ...LOOK, size: 10 },
      { width: 44, height: 60 },
      measure,
      { multiline: true },
    );
    expect(marks).toMatchObject([{ lines: ["one two", "three"] }]);
  });

  it("spreads letters over cells", () => {
    const { marks } = layOutText(
      "AB",
      LOOK,
      { width: 100, height: 20 },
      measure,
      { cells: 4 },
    );
    expect(marks.map((mark) => mark.kind === "text" && mark.x)).toEqual([
      12.5, 37.5,
    ]);
  });
});

describe("toWidget", () => {
  it("reads place, look and name", () => {
    const widget = toWidget(
      {
        id: "7R",
        subtype: "Widget",
        fieldType: "Tx",
        fieldName: "form[0].lastName[0]",
        fieldValue: "A\rB",
        rect: [10, 20, 110, 40],
        multiLine: true,
        rotation: 90,
        defaultAppearanceData: {
          fontSize: 9,
          fontName: "TiBo",
          fontColor: [255, 0, 0],
        },
      },
      2,
      90,
      (x, y) => [x, 100 - y],
    );
    expect(widget).toMatchObject({
      label: "last Name",
      value: "A\nB",
      box: { x: 10, y: 60, width: 100, height: 20 },
      turn: 0,
      look: { font: "serif", bold: true, italic: false, color: "#ff0000" },
    });
  });

  it("leaves out buttons that only do something", () => {
    expect(
      toWidget(
        { id: "1R", subtype: "Widget", fieldType: "Btn", rect: [0, 0, 9, 9] },
        0,
        0,
        (x, y) => [x, y],
      ),
    ).toBeUndefined();
  });
});

describe("fillForm", () => {
  let source: Uint8Array<ArrayBuffer>;
  let widgets: Widget[];

  beforeAll(async () => {
    source = (await makeForm()).data;
    const document = await PDFDocument.load(source);
    widgets = document
      .getForm()
      .getFields()
      .flatMap((field) =>
        field.acroField.getWidgets().map((widget, index): Widget => {
          const { x, y, width, height } = widget.getRectangle();
          const ref = document.context.getObjectRef(widget.dict)!;
          const shared = {
            id: `${ref.objectNumber}R`,
            page: 0,
            name: field.getName(),
            label: field.getName(),
            box: { x, y, width, height },
            turn: 0,
            look: LOOK,
            isRequired: field.isRequired(),
            isReadOnly: false,
          };
          const kind = field.constructor.name;
          if (/Text/.test(kind))
            return {
              ...shared,
              kind: "text",
              value: "",
              multiline: false,
              cells: 0,
              most: 0,
            };
          if (/Dropdown/.test(kind))
            return {
              ...shared,
              kind: "choice",
              value: ["Central"],
              options: ["Central", "Riverside"].map((value) => ({
                value,
                label: value,
              })),
              isMenu: true,
              isEditable: false,
              isMultiple: false,
            };
          return {
            ...shared,
            kind: /Radio/.test(kind) ? "radio" : "check",
            value: false,
            means: String(index),
            staysOn: false,
          };
        }),
      );
  });

  /** Fills the sample and opens the result. */
  const fill = async (isLocked: boolean) => {
    const student = widgets.filter(({ name }) => name === "membership")[1];
    const wish = widgets.find(({ name }) => name === "wish 2")!;
    let answers = {
      ...firstAnswers(widgets),
      name: "Zoë Łukasz",
      branch: ["Riverside"],
    };
    for (const widget of [student, wish])
      if (widget.kind === "check" || widget.kind === "radio")
        answers = { ...answers, ...press(answers, widget, widgets) };
    expect(countFields(widgets, answers)).toMatchObject({
      filled: 4,
      missing: [],
    });
    const [file] = await fillForm(
      {
        source: { file: new Blob([source]) },
        fields: toFields(widgets, answers, measure),
        isLocked,
        name: "filled.pdf",
      },
      undefined,
      testSupplies,
    );
    return PDFDocument.load(file.data);
  };

  it("stores answers that other programs can read and change", async () => {
    const document = await fill(false);
    const form = document.getForm();
    expect(form.getTextField("name").getText()).toBe("Zoë Łukasz");
    expect(form.getDropdown("branch").getSelected()).toEqual(["Riverside"]);
    expect(form.getRadioGroup("membership").getSelected()).toBe("Student");
    expect(form.getCheckBox("wish 2").isChecked()).toBe(true);
    expect(form.getCheckBox("wish 1").isChecked()).toBe(false);
    form.getTextField("name").setText("Other");
    form.updateFieldAppearances(
      await document.embedFont(StandardFonts.Helvetica),
    );
  });

  it("turns answers into plain content when locked", async () => {
    const document = await fill(true);
    expect(document.catalog.has(PDFName.of("AcroForm"))).toBe(false);
    expect(document.getPage(0).node.Annots()).toBeUndefined();
  });
});
