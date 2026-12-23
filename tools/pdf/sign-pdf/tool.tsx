"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  MousePointer2,
  PenLine,
  Plus,
  Signature as SignatureIcon,
  Type,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { todayIso } from "@/lib/dates";
import { pluralize } from "@/lib/utils";
import { OptionBar } from "@/tools/data/_table/controls";

import { EditorPages } from "../_editor/editor-pages";
import { picturesIn, toStamps } from "../_editor/items";
import { Properties } from "../_editor/properties";
import { makeSign, makeText } from "../_editor/ready-marks";
import { ToolButtons, type ToolChoice } from "../_editor/tool-buttons";
import { SELECT, useEditor } from "../_editor/use-editor";
import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import type { JobInput } from "../_kit/jobs";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import type { Mark } from "../_marks/marks";
import { useFaces } from "../_marks/use-faces";
import { useMarkPictures } from "../_marks/use-mark-pictures";
import { writeDate } from "../pdf-header-footer/plan";
import { SignatureMaker } from "./signature-maker";
import type { Signature } from "./signatures";
import { useSignPages } from "./use-sign-pages";

let nextId = 1;

/** Makes signatures, puts them on pages and saves the file. */
const Signer = ({ pdf }: { pdf: OpenPdf }) => {
  const editor = useEditor(pdf);
  const { items, tool, looks } = editor;
  const pictures = useMarkPictures();
  const [signatures, setSignatures] = useState<readonly Signature[]>([]);
  const [isMaking, setIsMaking] = useState(true);
  const [target, setTarget] = useState<{ page: number }>();
  const [name, setName] = useState(`${stem(pdf.name)}-signed`);
  const signPages = useSignPages(pdf);
  const faces = useMemo(
    () => [
      looks.text,
      ...items.flatMap(({ mark }) => (mark.kind === "text" ? [mark] : [])),
    ],
    [looks.text, items],
  );
  useFaces(faces);

  const tools = useMemo((): ToolChoice[] => {
    const date = writeDate(todayIso(), "long");
    return [
      { tool: SELECT, label: "Select", icon: MousePointer2 },
      ...signatures.map(({ id, label, mark }) => ({
        tool: { kind: "place" as const, id: `signature ${id}`, label, mark },
        label,
        icon: SignatureIcon,
      })),
      { tool: { kind: "text" }, label: "Text", icon: Type },
      {
        tool: {
          kind: "place",
          id: "date",
          label: "Date",
          mark: makeText(date, looks.text),
          text: date,
        },
        label: "Date",
        icon: CalendarDays,
      },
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
      { tool: { kind: "pen" }, label: "Pen", icon: PenLine },
    ];
  }, [signatures, looks.text]);

  /** Keeps a finished signature and puts it in the hand. */
  const keep = (mark: Mark) => {
    const id = nextId++;
    const label = signatures.length
      ? `Signature ${signatures.length + 1}`
      : "Signature";
    setSignatures([...signatures, { id, label, mark }]);
    setIsMaking(false);
    editor.choose(undefined);
    editor.setTool({ kind: "place", id: `signature ${id}`, label, mark });
    if (signPages.length) setTarget({ page: signPages[0] });
  };

  const { filesOf } = pictures;
  const input = useMemo(
    (): JobInput<"stamp"> | null =>
      items.length
        ? {
            source: { file: pdf.file, password: pdf.password },
            stamps: toStamps(items),
            pictures: filesOf(picturesIn(items)),
            name: pdfName(name, "signed"),
          }
        : null,
    [pdf, items, filesOf, name],
  );
  const hint =
    tool.kind === "place"
      ? `Click on the page where the ${tool.label.toLowerCase()} should go.`
      : tool.kind === "text"
        ? "Click where the text should start."
        : tool.kind === "pen"
          ? "Write straight onto the page."
          : "Click something you added to move it, resize it or put it on all pages.";

  return (
    <div className="space-y-3">
      {isMaking ? (
        <SignatureMaker
          onReady={keep}
          onPicture={pictures.keep}
          onCancel={signatures.length ? () => setIsMaking(false) : undefined}
        />
      ) : (
        <Button variant="ghost" size="sm" onClick={() => setIsMaking(true)}>
          <Plus aria-hidden="true" />
          Add initials or another signature
        </Button>
      )}
      {signPages.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">There may be a place to sign on</span>
          {signPages.slice(0, 8).map((page) => (
            <Button
              key={page}
              variant="secondary"
              size="sm"
              onClick={() => setTarget({ page })}
            >
              Page {page + 1}
            </Button>
          ))}
        </div>
      )}
      <ToolButtons editor={editor} tools={tools} />
      <Properties editor={editor} hint={hint} />
      <EditorPages editor={editor} pictures={pictures.urls} target={target} />
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
      </OptionBar>
      <RunBar
        job="stamp"
        input={input}
        label="Save signed PDF"
        busyLabel="Saving pages"
        hint={
          items.length
            ? `${pluralize(items.length, "item")} on ${pluralize(new Set(items.map((item) => item.page)).size, "page")}`
            : signatures.length
              ? "Put your signature on a page first."
              : "Make a signature first."
        }
      />
    </div>
  );
};

/** Sign PDF: draws, types or photographs a signature and puts it on the pages. */
const SignPdf = () => (
  <SinglePdf title="Drop the PDF to sign" sample="agreement">
    {(pdf) => <Signer key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default SignPdf;
