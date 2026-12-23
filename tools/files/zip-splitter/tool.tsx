"use client";

import { useMemo, useState } from "react";
import { Scissors } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { downloadBlob } from "@/lib/download";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { MadeFiles } from "../_kit/made-files";
import { NameField } from "../_kit/name-field";
import { Progress } from "../_kit/progress";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import type { PlacedFile } from "../_kit/types";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import { suggestName, zipName } from "../_kit/zip-name";
import { LIMITS, readLimit, type LimitChoice } from "./limits";

/** Whether the visitor dropped a finished ZIP to divide. */
const isOneZip = (files: readonly PlacedFile[]): boolean =>
  files.length === 1 && /\.zip$/i.test(files[0].path);

/** ZIP Splitter: divides files or a ZIP among several complete ZIPs below a size limit. */
const ZipSplitter = () => {
  const state = useFiles();
  const { files } = state;
  const [typed, setTyped] = useState("");
  const [choice, setChoice] = useState<LimitChoice>("email");
  const [custom, setCustom] = useState("");
  const [keepOrder, setKeepOrder] = useState(false);
  const { run, cancel, read } = useJob("split");

  const limit = readLimit(choice, custom);
  const suggested = suggestName(files);
  const input = useMemo(
    () =>
      files.length && limit.ok
        ? {
            from: isOneZip(files) ? { zip: files[0].file } : { files },
            name: zipName(typed, suggested).replace(/\.zip$/, ""),
            limit: limit.value,
            keepOrder,
          }
        : null,
    // The limit is made anew with every render, so its parts are compared.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [files, typed, suggested, keepOrder, limit.ok && limit.value],
  );
  const { busy, progress, output, error } = read(input);

  /** Makes the parts, and saves the result when there is only one. */
  const start = async () => {
    if (!input) return;
    const result = await run(input);
    if (result?.files.length === 1)
      downloadBlob(result.files[0].data, result.files[0].name);
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={state.add}
        title={
          state.empty
            ? "Drop files, a folder or a ZIP here"
            : "Drop more to add them"
        }
        hint="They are divided on this device, not uploaded."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton onClick={() => state.add(sampleFiles())} />
        )}
      </FolderDrop>
      {!state.empty && (
        <>
          <GatheredFiles state={state} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Largest size of a part"
              value={choice}
              onChange={(value) => setChoice(value as LimitChoice)}
              options={LIMITS}
              hint={
                choice === "email"
                  ? "Attachments grow by about a third on their way, so this stays below a limit of 25 MB."
                  : undefined
              }
            />
            {choice === "custom" && (
              <NumberField
                label="Size in MB"
                suffix="MB"
                value={custom}
                onChange={setCustom}
                placeholder="50"
                error={custom && !limit.ok ? limit.error : undefined}
              />
            )}
            <NameField
              label="Name of the parts"
              ending="-1.zip"
              value={typed}
              placeholder={suggested}
              onChange={setTyped}
            />
          </div>
          <div className="space-y-1">
            <Checkbox
              label="Keep files in order"
              checked={keepOrder}
              onChange={() => setKeepOrder(!keepOrder)}
            />
            <p className="text-xs text-muted">
              Useful for photos. It can take a part or two more.
            </p>
          </div>
          {busy ? (
            <Progress
              label="Making the parts"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button size="lg" disabled={!input} onClick={() => void start()}>
              <Scissors aria-hidden="true" />
              Split into ZIPs
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && output.leftOut.length > 0 && (
            <div
              role="alert"
              className="space-y-1 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm"
            >
              <p className="font-medium">
                {pluralize(output.leftOut.length, "file")} left out, because{" "}
                {output.leftOut.length === 1 ? "it is" : "each is"} larger than
                a part even when compressed. Choose a larger size, or send{" "}
                {output.leftOut.length === 1 ? "it" : "them"} by a cloud link.
              </p>
              <ul className="max-h-40 overflow-y-auto">
                {output.leftOut.map(({ path, size }) => (
                  <li key={path} className="break-all">
                    {path} · {formatBytes(size)}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {output && output.files.length > 0 && (
            <MadeFiles
              files={output.files}
              saved={output.files.length === 1}
              summary={
                output.files.length === 1
                  ? "Everything fits into one ZIP."
                  : "Each part is a complete ZIP that opens without the others."
              }
            />
          )}
        </>
      )}
    </div>
  );
};

export default ZipSplitter;
