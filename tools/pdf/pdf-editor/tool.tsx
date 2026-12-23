"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Circle,
  Eraser,
  Highlighter,
  Minus,
  MousePointer2,
  MoveUpRight,
  PenLine,
  Square,
  TextCursorInput,
  Type,
  X,
} from "lucide-react";

import { pluralize } from "@/lib/utils";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { usePastedImage } from "@/tools/security/_kit/use-pasted-image";

import { EditorPages } from "../_editor/editor-pages";
import { picturesIn, toStamps } from "../_editor/items";
import { Properties } from "../_editor/properties";
import { makeSign } from "../_editor/ready-marks";
import { ToolButtons, type ToolChoice } from "../_editor/tool-buttons";
import { SELECT, useEditor, type Tool } from "../_editor/use-editor";
import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import type { JobInput } from "../_kit/jobs";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { isWritable } from "../_marks/letters";
import { PictureButton } from "../_marks/picture-button";
import { useFaces } from "../_marks/use-faces";
import { useMarkPictures } from "../_marks/use-mark-pictures";

const TOOLS: readonly ToolChoice[] = [
  { tool: SELECT, label: "Select", icon: MousePointer2 },
  { tool: { kind: "text" }, label: "Text", icon: Type },
  { tool: { kind: "retype" }, label: "Replace text", icon: TextCursorInput },
  { tool: { kind: "highlight" }, label: "Highlight", icon: Highlighter },
  { tool: { kind: "pen" }, label: "Draw", icon: PenLine },
  { tool: { kind: "box" }, label: "Box", icon: Square },
  { tool: { kind: "oval" }, label: "Oval", icon: Circle },
  { tool: { kind: "arrow" }, label: "Arrow", icon: MoveUpRight },
  { tool: { kind: "line" }, label: "Line", icon: Minus },
  {
    tool: {
      kind: "place",
      id: "tick",
      label: "Tick",
      mark: makeSign("tick", "#000000"),
    },
    label: "Tick",
    icon: Check,
  },
  {
    tool: {
      kind: "place",
      id: "cross",
      label: "Cross",
      mark: makeSign("cross", "#000000"),
    },
    label: "Cross",
    icon: X,
  },
  { tool: { kind: "cover" }, label: "White cover", icon: Eraser },
];

/** What to do with each tool. */
const HINTS: Readonly<Partial<Record<Tool["kind"], string>>> = {
  select: "Choose a tool above, or click something you added to change it.",
  text: "Click where the text should start.",
  retype: "Click a line on the page to write it anew.",
  highlight: "Drag over the words to mark.",
  pen: "Draw with the mouse, a pen or your finger.",
  box: "Drag from one corner to the other.",
  oval: "Drag from one corner to the other.",
  arrow: "Drag from the start to the tip.",
  line: "Drag from one end to the other.",
  cover: "Drag over what should not be seen.",
  place: "Click where it should go.",
};

/** Widest a new picture gets, as a share of the page. */
const PICTURE_SHARE = 0.4;

/** Tools, pages and the button that saves them. */
const PageEditor = ({ pdf }: { pdf: OpenPdf }) => {
  const editor = useEditor(pdf);
  const { items, tool, add, page } = editor;
  const pictures = useMarkPictures();
  const [name, setName] = useState(`${stem(pdf.name)}-edited`);
  const faces = useMemo(
    () => [
      editor.looks.text,
      ...items.flatMap(({ mark }) => (mark.kind === "text" ? [mark] : [])),
    ],
    [editor.looks.text, items],
  );
  useFaces(faces);

  /** Opens a picture and puts it in the middle of the page in view. */
  const addPicture = async (file: File) => {
    const picture = await pictures.open(file);
    if (!picture) return;
    const size = pdf.sizes[page];
    const width = Math.min(
      size.width * PICTURE_SHARE,
      (picture.width / 96) * 72,
      ((size.height * PICTURE_SHARE) / picture.height) * picture.width,
    );
    const height = (width / picture.width) * picture.height;
    add({
      page,
      label: "Picture",
      mark: {
        kind: "picture",
        picture: picture.id,
        x: (size.width - width) / 2,
        y: (size.height - height) / 2,
        width,
        height,
      },
    });
  };
  usePastedImage((file) => void addPicture(file));

  const { filesOf } = pictures;
  const input = useMemo(
    (): JobInput<"stamp"> | null =>
      items.length
        ? {
            source: { file: pdf.file, password: pdf.password },
            stamps: toStamps(items),
            pictures: filesOf(picturesIn(items)),
            name: pdfName(name, "edited"),
          }
        : null,
    [pdf, items, filesOf, name],
  );
  const isDrawn = items.some(
    ({ mark }) =>
      mark.kind === "text" && mark.lines.some((line) => !isWritable(line)),
  );
  const isCovered = items.some(
    ({ mark, label }) =>
      (mark.kind === "text" && mark.cover) || label === "White cover",
  );

  const { setTool, choose } = editor;
  useEffect(() => {
    /** Lets go of the tool in the hand. */
    const press = ({ key, target }: KeyboardEvent) => {
      if (key !== "Escape") return;
      if ((target as HTMLElement).closest?.("input, textarea, select")) return;
      setTool(SELECT);
      choose(undefined);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [setTool, choose]);

  return (
    <div className="space-y-3">
      <ToolButtons editor={editor} tools={TOOLS}>
        <PictureButton variant="ghost" onFile={(file) => void addPicture(file)}>
          Picture
        </PictureButton>
      </ToolButtons>
      <Properties editor={editor} hint={HINTS[tool.kind]} />
      {pictures.error && <StatusLine error={pictures.error} />}
      <EditorPages editor={editor} pictures={pictures.urls} />
      {isCovered && (
        <p className="text-sm text-warning">
          What you cover can&apos;t be seen any more, but it stays inside the
          file and can be found with some effort. For secrets, use{" "}
          <Link
            href="/tools/redact-pdf"
            className="underline underline-offset-2"
          >
            Redact PDF
          </Link>
          .
        </p>
      )}
      {isDrawn && (
        <p className="text-sm text-muted">
          Some letters aren&apos;t in the fonts of this tool, so those lines are
          put in as sharp pictures.
        </p>
      )}
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
      </OptionBar>
      <RunBar
        job="stamp"
        input={input}
        label="Save PDF"
        busyLabel="Saving pages"
        hint={
          items.length
            ? `${pluralize(items.length, "change")} on ${pluralize(new Set(items.map((item) => item.page)).size, "page")}`
            : "Nothing was added yet."
        }
      />
    </div>
  );
};

/** PDF Editor: adds text, pictures, shapes, highlights and drawings, and replaces lines of text. */
const PdfEditor = () => (
  <SinglePdf title="Drop the PDF to edit" sample="agreement">
    {(pdf) => <PageEditor key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfEditor;
