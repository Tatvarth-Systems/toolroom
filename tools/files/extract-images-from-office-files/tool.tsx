"use client";

import { useMemo, useState } from "react";
import { Download, Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import { amountOf } from "../_kit/amount";
import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { makeOfficeSample } from "../_kit/office-sample-file";
import { Progress } from "../_kit/progress";
import { splitName } from "../_kit/safe-path";
import { SampleButton } from "../_kit/sample-button";
import { SaveCopy } from "../_kit/save-copy";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFiles } from "../_kit/use-files";
import { describePlaces, type Found } from "./logic";
import { Preview } from "./preview";

/** Pictures shown at once. */
const STEP = 60;

/** Extract Images from Office Files: shows and saves the pictures in documents, slides and sheets. */
const ExtractImages = () => {
  const state = useFiles();
  const { files } = state;
  const input = useMemo(
    () => (files.length ? { files: files.map(({ file }) => file) } : null),
    [files],
  );
  const { busy, progress, output, error, cancel } = useAutoJob(
    "extract",
    input,
  );
  /** Pictures that the visitor doesn't want. */
  const [left, setLeft] = useState<ReadonlySet<Found>>(new Set());
  const [shown, setShown] = useState(STEP);
  const chosen = useMemo(
    () => (output?.found ?? []).filter((one) => !left.has(one)),
    [output, left],
  );

  /** Takes a picture or leaves it out. */
  const toggle = (one: Found) => {
    const next = new Set(left);
    if (!next.delete(one)) next.add(one);
    setLeft(next);
  };
  /** Starts over. */
  const clear = () => {
    state.clear();
    setLeft(new Set());
    setShown(STEP);
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        folders={false}
        office
        accept=".docx,.docm,.dotx,.pptx,.pptm,.ppsx,.potx,.xlsx,.xlsm,.xltx,.xlsb,.odt,.odp,.ods"
        onFiles={state.add}
        title={
          state.empty
            ? "Drop Word, PowerPoint or Excel files here"
            : "Drop more files"
        }
        hint="Pictures come out in their original size. Nothing is uploaded."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton
            onClick={() => void makeOfficeSample("powerpoint").then(state.add)}
          />
        )}
      </FolderDrop>
      {busy && (
        <Progress
          label="Looking for pictures"
          progress={progress}
          onCancel={cancel}
        />
      )}
      {error && <StatusLine error={error} />}
      {output && <Failures items={output.failed} />}
      {output && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm">
              <span className="font-medium">
                {output.found.length
                  ? `${amountOf(output.found.length, "file")} found`
                  : "No pictures found"}
              </span>
              {output.found.length > 0 && (
                <span className="text-muted">
                  {" "}
                  · {formatCount(chosen.length)} chosen,{" "}
                  {formatBytes(
                    chosen.reduce((sum, { file }) => sum + file.size, 0),
                  )}
                </span>
              )}
            </p>
            <div className="flex flex-wrap gap-1">
              {output.found.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setLeft(new Set(chosen.length === 0 ? [] : output.found))
                  }
                >
                  {chosen.length === 0 ? "Choose all" : "Choose none"}
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={clear}>
                <Eraser aria-hidden="true" />
                Clear
              </Button>
            </div>
          </div>
          {output.found.length > 0 && (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {output.found.slice(0, shown).map((one) => (
                  <li
                    key={one.path}
                    className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface text-xs has-checked:border-accent"
                  >
                    <label className="cursor-pointer">
                      <Preview found={one} />
                      <span className="flex items-start gap-2 px-2.5 pt-2">
                        <input
                          type="checkbox"
                          checked={!left.has(one)}
                          onChange={() => toggle(one)}
                          className="size-4 shrink-0 accent-accent"
                        />
                        <span className="min-w-0 font-medium wrap-anywhere">
                          {one.path}
                        </span>
                      </span>
                    </label>
                    <div className="mt-auto flex items-end justify-between gap-1 py-1 pr-1 pl-2.5 text-muted">
                      <p className="min-w-0 py-1">
                        {formatBytes(one.file.size)}
                        {one.places.length > 1 && (
                          <span className="block wrap-anywhere">
                            {describePlaces(one.places)}
                          </span>
                        )}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0"
                        aria-label={`Download ${one.path}`}
                        onClick={() => downloadBlob(one.file, one.file.name)}
                      >
                        <Download aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
              {output.found.length > shown && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShown(shown + STEP)}
                >
                  Show more ({formatCount(output.found.length - shown)} left)
                </Button>
              )}
              {output.found.some(({ kind }) => kind === "drawing") && (
                <p className="text-sm text-muted">
                  EMF, WMF and WDP files are Windows formats. Browsers
                  can&apos;t show them, but they are saved as they are. Office
                  and many drawing programs on Windows open them.
                </p>
              )}
              <SaveCopy
                files={chosen}
                name={
                  files.length === 1
                    ? `${splitName(files[0].file.name)[0]} pictures`
                    : "Pictures"
                }
              />
            </>
          )}
        </>
      )}
    </div>
  );
};

export default ExtractImages;
