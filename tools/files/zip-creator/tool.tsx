"use client";

import { useMemo, useState } from "react";
import { FileArchive } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { MadeFiles } from "../_kit/made-files";
import { NameField } from "../_kit/name-field";
import { Progress } from "../_kit/progress";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import { suggestName, zipName } from "../_kit/zip-name";

/** Says how much smaller the ZIP is than the files in it. */
const compare = (before: number, after: number): string => {
  const saved = Math.round((1 - after / before) * 100);
  return saved >= 1
    ? `${saved}% smaller than the ${formatBytes(before)} of files in it.`
    : "About as large as the files in it, which are compressed already.";
};

/** ZIP Creator: packs files and folders into one ZIP. */
const ZipCreator = () => {
  const state = useFiles();
  const { files } = state;
  const [typed, setTyped] = useState("");
  const [compress, setCompress] = useState(true);
  const { run, cancel, read } = useJob("zip");

  const suggested = suggestName(files);
  const input = useMemo(
    () =>
      files.length
        ? { files, compress, name: zipName(typed, suggested) }
        : null,
    [files, compress, typed, suggested],
  );
  const { busy, progress, output, error } = read(input);
  const size = files.reduce((sum, { file }) => sum + file.size, 0);

  /** Makes the ZIP and saves it. */
  const start = async () => {
    if (!input) return;
    const made = await run(input);
    if (made) downloadBlob(made.data, made.name);
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={state.add}
        title={
          state.empty ? "Drop files or folders here" : "Drop more to add them"
        }
        hint="Any kind of file. Nothing is uploaded."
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
            <NameField
              value={typed}
              placeholder={suggested}
              onChange={setTyped}
            />
            <div className="space-y-1.5 sm:pt-7">
              <Checkbox
                label="Make files smaller"
                checked={compress}
                onChange={() => setCompress(!compress)}
              />
              <p className="text-xs text-muted">
                Turn it off to only put files together, which is quicker.
              </p>
            </div>
          </div>
          {busy ? (
            <Progress
              label="Making the ZIP"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button size="lg" disabled={!input} onClick={() => void start()}>
              <FileArchive aria-hidden="true" />
              Create ZIP
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && (
            <MadeFiles
              saved
              files={[output]}
              summary={size > 0 && compare(size, output.data.size)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ZipCreator;
