"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MousePointer2,
  SquareDashed,
  TextSelect,
  Trash2,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { EditLayer } from "../_editor/edit-layer";
import { redaction } from "../_editor/items";
import { PageStack } from "../_editor/page-stack";
import { HistoryButtons } from "../_editor/properties";
import { ToolButtons, type ToolChoice } from "../_editor/tool-buttons";
import { SELECT, useEditor, type Tool } from "../_editor/use-editor";
import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import type { PageText } from "../_kit/page-text";
import { SinglePdf } from "../_kit/pdf-input";
import { readPages } from "../_kit/read-pages";
import { ResultPanel, type Outcome } from "../_kit/result-panel";
import type { OpenPdf } from "../_kit/types";
import { findMatches, isInside, type Wanted } from "./find";
import { Finder, type SearchResult } from "./finder";
import { redact, type Redacted } from "./save";

const TOOLS: readonly ToolChoice[] = [
  { tool: { kind: "redact-text" }, label: "Mark text", icon: TextSelect },
  { tool: { kind: "redact-area" }, label: "Mark area", icon: SquareDashed },
  { tool: SELECT, label: "Move and resize", icon: MousePointer2 },
];

/** What to do with each tool. */
const HINTS: Partial<Record<Tool["kind"], string>> = {
  "redact-text": "Click a word or drag over a line. Whole words are marked.",
  "redact-area":
    "Drag a box over a photo, a signature or anything else on the page.",
  select: "Click a mark to move, resize or remove it.",
};

const COLORS = [
  { value: "#000000", label: "Black" },
  { value: "#ffffff", label: "White" },
] as const;

const NO_PICTURES = {};

/** Pages to mark and the button that takes the marked places out. */
const Redactor = ({ pdf }: { pdf: OpenPdf }) => {
  const editor = useEditor(pdf);
  const { items, tool, page, addAll, setTool, choose } = editor;
  const [color, setColor] =
    useState<(typeof COLORS)[number]["value"]>("#000000");
  const [everyPage, setEveryPage] = useState(false);
  const [keepBookmarks, setKeepBookmarks] = useState(false);
  const [name, setName] = useState(`${stem(pdf.name)}-redacted`);
  const [target, setTarget] = useState<{ page: number }>();
  const texts = useRef<Promise<PageText[]>>(undefined);

  useEffect(() => setTool({ kind: "redact-text" }), [setTool]);
  useEffect(() => {
    /** Lets go of the chosen mark. */
    const press = ({ key }: KeyboardEvent) =>
      key === "Escape" && choose(undefined);
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [choose]);

  /** Marks everything that fits a search and isn't marked yet. */
  const search = useCallback(
    async (wanted: Wanted): Promise<SearchResult> => {
      texts.current ??= readPages(pdf, { letters: true });
      const pages = await texts.current.catch((problem) => {
        texts.current = undefined;
        throw problem;
      });
      let found = 0;
      let added = 0;
      const marks = pages.flatMap((text, index) => {
        const present = items.flatMap(({ page: own, mark }) =>
          own === index && mark.kind === "shape" ? [mark] : [],
        );
        return findMatches(text, wanted).flatMap(({ boxes }) => {
          found += 1;
          const fresh = boxes.filter(
            (box) => !present.some((mark) => isInside(box, mark)),
          );
          if (fresh.length) added += 1;
          return fresh.map((box) => ({
            page: index,
            mark: redaction(box),
            label: "Mark",
          }));
        });
      });
      addAll(marks);
      if (marks.length) setTarget({ page: marks[0].page });
      return {
        found,
        added,
        isScan: pages.every(({ layers }) => !layers.length),
      };
    },
    [pdf, items, addAll],
  );

  const input = useMemo(
    () =>
      items.length
        ? {
            pdf,
            items,
            color,
            everyPage,
            keepBookmarks,
            name: pdfName(name, "redacted"),
          }
        : null,
    [pdf, items, color, everyPage, keepBookmarks, name],
  );
  const marked = useMemo(() => {
    const counts = new Map<number, number>();
    for (const { page: own } of items)
      counts.set(own, (counts.get(own) ?? 0) + 1);
    return [...counts].sort(([a], [b]) => a - b);
  }, [items]);
  const size = pdf.sizes[page];

  return (
    <div className="space-y-4">
      <Finder onSearch={search} />
      <div className="space-y-2">
        <ToolButtons editor={editor} tools={TOOLS}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              addAll([
                {
                  page,
                  label: "Mark",
                  mark: redaction({
                    x: 0,
                    y: 0,
                    width: size.width,
                    height: size.height,
                  }),
                },
              ])
            }
          >
            Mark whole page
          </Button>
        </ToolButtons>
        <p className="text-sm text-muted">{HINTS[tool.kind]}</p>
      </div>
      <PageStack
        pdf={pdf}
        target={target}
        onPageChange={editor.setPage}
        bar={
          <div className="ml-auto flex flex-wrap items-center gap-x-1">
            <Button
              variant="ghost"
              size="sm"
              disabled={!editor.selected}
              onClick={() =>
                editor.selected && editor.remove(editor.selected.id)
              }
            >
              <Trash2 aria-hidden="true" />
              Remove
            </Button>
            <HistoryButtons editor={editor} />
          </div>
        }
      >
        {(index, scale) => (
          <EditLayer
            editor={editor}
            page={index}
            scale={scale}
            pictures={NO_PICTURES}
          />
        )}
      </PageStack>
      {marked.length > 0 && (
        <div className="flex max-h-40 flex-wrap items-center gap-1.5 overflow-y-auto p-1 text-sm">
          <span className="mr-1 text-muted">Marked:</span>
          {marked.map(([own, count]) => (
            <Button
              key={own}
              variant="secondary"
              size="sm"
              onClick={() => setTarget({ page: own })}
            >
              Page {own + 1}
              <span className="text-muted tabular-nums">{count}</span>
            </Button>
          ))}
          <Button variant="ghost" size="sm" onClick={editor.clear}>
            Remove all marks
          </Button>
        </div>
      )}
      <OptionBar>
        <InlineSelect
          label="Boxes"
          value={color}
          options={COLORS}
          onChange={setColor}
        />
        <FileNameField value={name} onChange={setName} />
        <Checkbox
          label="Turn every page into a picture"
          checked={everyPage}
          onChange={(event) => setEveryPage(event.target.checked)}
        />
        <Checkbox
          label="Keep bookmarks"
          checked={keepBookmarks}
          onChange={(event) => setKeepBookmarks(event.target.checked)}
        />
      </OptionBar>
      <ResultPanel
        pdf={pdf}
        input={input}
        task={redact}
        label="Redact PDF"
        busyLabel="Taking out what you marked"
        hint={
          items.length
            ? `${pluralize(items.length, "place")} on ${pluralize(marked.length, "page")} marked`
            : "Mark something first."
        }
      >
        {(outcome: Outcome) => {
          const { leaks } = outcome as Redacted;
          return (
            leaks.length > 0 && (
              <Button
                variant="secondary"
                onClick={() =>
                  void search({
                    words: leaks,
                    wholeWords: true,
                    details: new Set(),
                  })
                }
              >
                <WandSparkles aria-hidden="true" />
                Mark those places too
              </Button>
            )
          );
        }}
      </ResultPanel>
    </div>
  );
};

/** Redact PDF: takes words and areas out of a file, with nothing left below the boxes. */
const RedactPdf = () => (
  <SinglePdf title="Drop the PDF to redact" sample="private">
    {(pdf) => <Redactor key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default RedactPdf;
