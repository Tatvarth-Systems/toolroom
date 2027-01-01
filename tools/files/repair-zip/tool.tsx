"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { Failures } from "../_kit/failures";
import { FolderDrop } from "../_kit/folder-drop";
import { MadeFiles } from "../_kit/made-files";
import { Progress } from "../_kit/progress";
import { runJob } from "../_kit/run-job";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import { useJob } from "../_kit/use-job";
import type { RepairResult } from "./logic";

/** Says in one sentence how the rescue went. */
const summarize = ({
  good,
  partial,
  lost,
  unchecked,
  healthy,
}: RepairResult): string => {
  if (healthy)
    return `Nothing is wrong with this ZIP. ${good.length === 1 ? "The file in it is" : `All ${good.length} files in it are`} complete.`;
  const parts = [
    `${pluralize(good.length, "file")} complete`,
    partial.length > 0 && `${partial.length} incomplete`,
    lost.length > 0 && `${lost.length} lost`,
    unchecked.length > 0 && `${unchecked.length} that can't be checked`,
  ].filter(Boolean);
  return `${parts.join(", ")}.`;
};

/** What a repair found, and the new ZIP. */
const Outcome = ({ result }: { result: RepairResult }) => (
  <div className="space-y-4">
    <p role="status" className="text-sm font-medium">
      {summarize(result)}
    </p>
    {result.partial.length > 0 && (
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Only partly readable</h3>
        <Failures items={result.partial} />
      </div>
    )}
    {result.lost.length > 0 && (
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Lost</h3>
        <Failures items={result.lost} />
      </div>
    )}
    {result.unchecked.length > 0 && (
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Not checked</h3>
        <Failures items={result.unchecked} />
      </div>
    )}
    {result.made && !result.healthy && (
      <MadeFiles
        files={[result.made]}
        summary={
          result.partial.length > 0
            ? "Incomplete files are in a folder of their own."
            : "It holds every file that is complete."
        }
      />
    )}
  </div>
);

/** Repair ZIP: rescues what is readable in a damaged ZIP. */
const RepairZip = () => {
  const [input, setInput] = useState<{ file: File } | null>(null);
  const { run, cancel, read } = useJob("repair");
  const { busy, progress, output, error } = read(input);

  /** Starts to go through a ZIP. */
  const open = (file: File) => {
    const next = { file };
    setInput(next);
    void run(next);
  };

  /** Goes back to the start. */
  const reset = () => {
    cancel();
    setInput(null);
  };

  /** Makes a ZIP whose end is missing, as after a broken download. */
  const openSample = async () => {
    const { data } = await runJob("zip", {
      files: sampleFiles(),
      name: "goa-trip.zip",
      compress: true,
    });
    open(new File([data.slice(0, data.size * 0.55)], "goa-trip.zip"));
  };

  if (!input)
    return (
      <FolderDrop
        multiple={false}
        folders={false}
        onFiles={([{ file }]) => open(file)}
        title="Drop a damaged ZIP here"
        hint="It is only read, on this device. The original stays as it is."
        className="py-12"
      >
        <SampleButton onClick={() => void openSample()} />
      </FolderDrop>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5 text-sm">
        <p className="min-w-0">
          <span className="font-medium break-all">{input.file.name}</span>{" "}
          <span className="text-muted">{formatBytes(input.file.size)}</span>
        </p>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw aria-hidden="true" />
          Another ZIP
        </Button>
      </div>
      {busy && (
        <Progress
          label="Looking for files"
          progress={progress}
          onCancel={reset}
        />
      )}
      {error && <StatusLine error={error} />}
      {output && <Outcome result={output} />}
    </div>
  );
};

export default RepairZip;
