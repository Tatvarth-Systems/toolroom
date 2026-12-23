"use client";

import { useMemo, useState } from "react";
import { LockOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";

import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { MadeFiles } from "../_kit/made-files";
import { makeOfficeSample } from "../_kit/office-sample-file";
import { Progress } from "../_kit/progress";
import { SampleButton } from "../_kit/sample-button";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import { isGuarded, type Workbook } from "./logic";

/** Lists the sheets of a workbook with what is set on them. */
const Book = ({ book }: { book: Workbook }) => (
  <li className="space-y-3 rounded-lg border border-border p-4 text-sm">
    <div>
      <p className="font-medium break-all">{book.name}</p>
      <p className="text-muted">
        {isGuarded(book)
          ? [
              book.sheets.some((sheet) => sheet.protected) &&
                "Cells are protected.",
              book.structure &&
                "Sheets can't be added, renamed, moved or shown.",
              book.writeLock &&
                "Excel suggests read-only, or asks for a password before changes can be saved.",
            ]
              .filter(Boolean)
              .join(" ")
          : "Nothing is protected in this workbook."}
      </p>
    </div>
    <ul className="max-h-60 divide-y divide-border overflow-y-auto">
      {book.sheets.map((sheet, index) => (
        <li key={index} className="flex justify-between gap-3 py-1.5">
          <span className="min-w-0 wrap-anywhere">{sheet.name}</span>
          <span className="shrink-0 text-muted">
            {[sheet.protected && "protected", sheet.hidden && "hidden"]
              .filter(Boolean)
              .join(", ") || "open"}
          </span>
        </li>
      ))}
    </ul>
    {book.signed && (
      <p className="text-warning">
        This workbook is digitally signed. The copy won&apos;t be, because any
        change ends a signature.
      </p>
    )}
    {book.macros && (
      <p className="text-muted">
        It has macros. They stay, and so does a password on their code.
      </p>
    )}
  </li>
);

/** Unprotect Excel Sheet: saves workbooks without the protection of their sheets and structure. */
const UnprotectExcelSheet = () => {
  const state = useFiles();
  const { files } = state;
  const [allowed, setAllowed] = useState(false);
  const [show, setShow] = useState(false);
  const input = useMemo(
    () => (files.length ? { files: files.map(({ file }) => file) } : null),
    [files],
  );
  const found = useAutoJob("inspectWorkbooks", input);
  const books = found.output?.books;
  const hidden = books?.some(({ sheets }) =>
    sheets.some((sheet) => sheet.hidden),
  );
  const useful = books?.some(isGuarded) || (hidden && show);
  const work = useMemo(() => {
    const names = new Set(books?.map(({ name }) => name));
    const chosen = files.flatMap(({ file }) =>
      names.has(file.name) ? [file] : [],
    );
    return chosen.length ? { files: chosen, show } : null;
  }, [files, books, show]);
  const { run, cancel, read } = useJob("unprotect");
  const { busy, progress, output, error } = read(work);

  /** Takes the protection off and saves the result when there is only one. */
  const start = async () => {
    if (!work) return;
    const result = await run(work);
    if (result?.made.length === 1)
      downloadBlob(result.made[0].data, result.made[0].name);
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        folders={false}
        office
        accept=".xlsx,.xlsm,.xltx,.xltm"
        onFiles={state.add}
        title={
          state.empty ? "Drop protected Excel files here" : "Drop more files"
        }
        hint="No password is needed for sheet protection. Nothing is uploaded."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton
            onClick={() => void makeOfficeSample("excel").then(state.add)}
          />
        )}
      </FolderDrop>
      {!state.empty && <GatheredFiles state={state} />}
      {found.busy && (
        <Progress
          label="Looking for protection"
          progress={found.progress}
          onCancel={state.clear}
        />
      )}
      {found.error && <StatusLine error={found.error} />}
      {found.output && <Failures items={found.output.failed} />}
      {books && books.length > 0 && (
        <>
          <ul className="space-y-3" aria-label="What was found">
            {books.map((book) => (
              <Book key={book.name} book={book} />
            ))}
          </ul>
          {hidden && (
            <Checkbox
              label="Also show hidden sheets"
              checked={show}
              onChange={() => setShow(!show)}
            />
          )}
          {useful && (
            <div>
              <Checkbox
                label="These are my files, or I have permission to change them"
                checked={allowed}
                onChange={() => setAllowed(!allowed)}
              />
            </div>
          )}
          {busy ? (
            <Progress
              label="Taking the protection off"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button
              size="lg"
              disabled={!work || !useful || !allowed}
              onClick={() => void start()}
            >
              <LockOpen aria-hidden="true" />
              Remove protection
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && <Failures items={output.failed} />}
          {output && output.made.length > 0 && (
            <MadeFiles
              files={output.made}
              saved={output.made.length === 1}
              summary="Every cell can be changed in this copy. Your original is still protected."
            />
          )}
        </>
      )}
    </div>
  );
};

export default UnprotectExcelSheet;
