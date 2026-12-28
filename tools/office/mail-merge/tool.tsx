"use client";

import { useMemo, useState } from "react";
import { Download, Eye, FileText, Sparkles } from "lucide-react";

import { CheckList, type Check } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob, downloadText } from "@/lib/download";
import { writeCsv } from "@/tools/data/_table/csv";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { createZip } from "@/tools/data/_table/zip";
import { explainProblem } from "@/tools/files/_kit/problems";
import type { WordPages } from "@/tools/pdf/_word/draw";
import { WordPagesView } from "@/tools/pdf/_word/word-pages";

import { fieldChecks } from "../_kit/field-checks";
import { letterToWord } from "../_kit/letter-output";
import { ListInput } from "../_kit/list-input";
import { Making } from "../_kit/making";
import { checkFields, findFields, lookupIn, readList } from "../_kit/merge";
import { RowPicker } from "../_kit/row-picker";
import { useMaking } from "../_kit/use-making";
import type { WordTemplate } from "./fill-word";
import {
  messageRows,
  MOST_ROWS,
  nameFiles,
  SAMPLE_LETTER,
  SAMPLE_LIST,
  SAMPLE_MESSAGE,
  writeMessages,
} from "./logic";

const SOURCES = [
  { value: "word", label: "Word file" },
  { value: "message", label: "Message" },
] as const;

/** Loads the Word code in the browser only, which keeps it out of the server. */
const loadFill = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("./fill-word");
/** Loads the layout of Word files in the browser only. */
const loadDraw = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("@/tools/pdf/_word/draw");

/** Fills a Word template or a message with the rows of a list. */
const MailMerge = () => {
  const [source, setSource] = useState<"word" | "message">("word");
  const [file, setFile] = useState<{ name: string; template: WordTemplate }>();
  const [error, setError] = useState("");
  const [listText, setListText] = useState("");
  const [message, setMessage] = useState("");
  const [pattern, setPattern] = useState("{{Number}} {{Name}}");
  const [chosen, setChosen] = useState(0);
  const [drawn, setDrawn] = useState<{ key: object[]; word: WordPages }>();
  const { make, setProblem, ...making } = useMaking();

  const all = useMemo(() => readList(listText), [listText]);
  const list = useMemo(
    () => ({ ...all, rows: all.rows.slice(0, MOST_ROWS) }),
    [all],
  );
  const count = list.rows.length;
  const index = Math.min(chosen, Math.max(0, count - 1));
  const names = useMemo(
    () =>
      source === "word"
        ? (file?.template.fields ?? [])
        : findFields(message).map(({ name }) => name),
    [source, file, message],
  );
  const messages = useMemo(
    () => (source === "message" ? writeMessages(message, list) : []),
    [source, message, list],
  );
  const hasTemplate =
    source === "word" ? Boolean(file) : Boolean(message.trim());
  const checks: Check[] = [
    ...(hasTemplate && !names.length
      ? [
          {
            level: "missing" as const,
            text: "The template has no fields. Write them in double curly brackets, such as {{Name}}.",
          },
        ]
      : []),
    ...(hasTemplate && count ? fieldChecks(checkFields(names, list)) : []),
    ...(all.rows.length > MOST_ROWS
      ? [
          {
            level: "advice" as const,
            text: `Only the first ${MOST_ROWS} of ${all.rows.length} rows are used. Do the rest in a second go.`,
          },
        ]
      : []),
    ...(source === "word" && file?.template.hasRules
      ? [
          {
            level: "advice" as const,
            text: "Your template has Word rules such as IF. They stay in the file as they are and aren't worked out here.",
          },
        ]
      : []),
  ];

  // A preview is only true for the template and the row it was made from.
  const preview =
    drawn?.key[0] === file && drawn?.key[1] === list.rows[index]
      ? drawn?.word
      : undefined;

  /** Opens a Word template. */
  const open = async (chosenFile: File | Blob, name: string) => {
    try {
      const { openTemplate } = await loadFill();
      setFile({ name, template: await openTemplate(chosenFile) });
      setError("");
    } catch (reason) {
      setFile(undefined);
      setError(explainProblem(reason));
    }
  };
  /** Fills in the example. */
  const fillExample = async () => {
    setListText(SAMPLE_LIST);
    setChosen(0);
    if (source === "message") setMessage(SAMPLE_MESSAGE);
    else await open(await letterToWord(SAMPLE_LETTER), "salary-letter.docx");
  };
  /** Shows the letter of the chosen row. */
  const show = async () => {
    if (!file) return;
    setProblem("");
    try {
      const [{ fillTemplate }, { drawWord }] = await Promise.all([
        loadFill(),
        loadDraw(),
      ]);
      const word = await drawWord(
        await fillTemplate(file.template, lookupIn(list, list.rows[index])),
      );
      setDrawn({ key: [file, list.rows[index]], word });
    } catch (reason) {
      setProblem(explainProblem(reason));
    }
  };
  /** Makes a Word file for every row and saves them as a ZIP. */
  const saveAll = async () => {
    if (!file) return;
    const files = await make(
      count,
      async (row) => {
        const { fillTemplate } = await loadFill();
        const blob = await fillTemplate(
          file.template,
          lookupIn(list, list.rows[row]),
        );
        return new Uint8Array(await blob.arrayBuffer());
      },
      explainProblem,
    );
    if (!files) return;
    const fileNames = nameFiles(pattern, list, "docx");
    if (files.length === 1)
      return downloadBlob(new Blob([files[0] as BlobPart]), fileNames[0]);
    downloadBlob(
      new Blob([
        createZip(
          files.map((data, row) => ({ name: fileNames[row], data })),
        ) as BlobPart,
      ]),
      "letters.zip",
    );
  };
  /** Makes one Word file with all letters. */
  const saveOne = async () => {
    if (!file) return;
    const made = await make(
      1,
      async () => {
        const { fillTogether } = await loadFill();
        return fillTogether(
          file.template,
          list.rows.map((row) => lookupIn(list, row)),
        );
      },
      explainProblem,
    );
    if (made) downloadBlob(made[0], "letters.docx");
  };

  const isBusy = Boolean(making.progress);
  const isReady = hasTemplate && count > 0 && !isBusy;
  const rowName =
    lookupIn(list, list.rows[index] ?? [])("Name") ??
    list.rows[index]?.[0] ??
    "";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Kind of template"
          options={SOURCES}
          value={source}
          onChange={setSource}
        />
        <Button variant="ghost" size="sm" onClick={() => void fillExample()}>
          <Sparkles aria-hidden="true" />
          Try an example
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-label="Template" className="min-w-0 space-y-3">
          <h2 className="font-sans text-base font-semibold tracking-normal">
            1. Template
          </h2>
          {source === "word" ? (
            <>
              <FileDrop
                accept=".docx,.docm,.dotx"
                onFiles={([first]) => void open(first, first.name)}
                title={
                  file
                    ? "Choose another template"
                    : "Drop your Word template here"
                }
                hint="With fields such as {{Name}}, or merge fields made in Word"
              />
              {file && (
                <p className="flex items-center gap-2 text-sm">
                  <FileText
                    className="size-4 shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 truncate">{file.name}</span>
                </p>
              )}
              {error && (
                <p role="alert" className="text-sm text-danger">
                  {error}
                </p>
              )}
            </>
          ) : (
            <TextField
              label="Your message"
              hint="For WhatsApp, SMS or email"
              rows={8}
              value={message}
              onChange={setMessage}
            />
          )}
          {names.length > 0 && (
            <p className="text-sm wrap-anywhere text-muted">
              Fields: {[...new Set(names)].join(", ")}
            </p>
          )}
        </section>
        <section aria-label="List" className="min-w-0 space-y-3">
          <h2 className="font-sans text-base font-semibold tracking-normal">
            2. List
          </h2>
          <ListInput
            label="Paste rows from Excel"
            hint="The first row holds the headings, such as Name and Address."
            value={listText}
            onChange={(next) => {
              setListText(next);
              setChosen(0);
            }}
          />
        </section>
      </div>

      <CheckList checks={checks} />

      <section aria-label="Result" className="space-y-4">
        <h2 className="font-sans text-base font-semibold tracking-normal">
          3. Result
        </h2>
        {!hasTemplate || !count ? (
          <p className="text-sm text-muted">
            Add a template and a list to see the result.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <RowPicker
                index={index}
                count={count}
                name={rowName}
                onChange={setChosen}
              />
              {source === "word" && (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!isReady}
                  onClick={() => void show()}
                >
                  <Eye aria-hidden="true" />
                  Preview
                </Button>
              )}
            </div>
            {source === "word" ? (
              <>
                {preview && (
                  <WordPagesView word={preview} label="Preview of the letter" />
                )}
                <TextField
                  label="File names"
                  hint="Fields work here too. {{Number}} counts the rows."
                  value={pattern}
                  maxLength={200}
                  onChange={setPattern}
                  className="max-w-md"
                />
                <div className="flex flex-wrap gap-2">
                  <Button disabled={!isReady} onClick={() => void saveAll()}>
                    <Download aria-hidden="true" />
                    {count === 1
                      ? "Save the letter"
                      : `Save ${count} Word files`}
                  </Button>
                  {count > 1 && (
                    <Button
                      variant="secondary"
                      disabled={!isReady || Boolean(file?.template.whyNotOne)}
                      onClick={() => void saveOne()}
                    >
                      <Download aria-hidden="true" />
                      One file for printing
                    </Button>
                  )}
                </div>
                {count > 1 && file?.template.whyNotOne && (
                  <p className="text-sm text-muted">
                    {file.template.whyNotOne}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="rounded-card border border-border bg-surface-muted/40 p-4 text-sm wrap-anywhere whitespace-pre-line">
                  {messages[index]}
                </p>
                <div className="flex flex-wrap gap-2">
                  <CopyButton
                    value={messages[index] ?? ""}
                    label="Copy this message"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      downloadText(
                        writeCsv(messageRows(list, messages), {
                          bom: true,
                          guardFormulas: true,
                        }),
                        "messages.csv",
                        "text/csv",
                      )
                    }
                  >
                    <Download aria-hidden="true" />
                    All as CSV
                  </Button>
                </div>
              </>
            )}
            <Making {...making} />
          </>
        )}
      </section>
    </div>
  );
};

export default MailMerge;
