"use client";

import { useState, type ReactNode } from "react";
import { Download, Eraser, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { FORMAT_LABELS } from "./formats";
import type { Made } from "./make";
import { savePictures } from "./save-pictures";

type State = { work: string; done?: string; error?: string };

/** Describes what was saved. */
const describe = (made: readonly Made[]): string => {
  const bytes = formatBytes(
    made.reduce((sum, { data }) => sum + data.length, 0),
  );
  return made.length === 1
    ? `Saved ${made[0].width} × ${made[0].height} pixels as ${FORMAT_LABELS[made[0].format]}, ${bytes}.`
    : `Saved ${made.length} pictures in a ZIP, ${bytes} in all.`;
};

/** Button that does the work when it is pressed and saves what comes out, for tools in which every small change would start it again. */
export const SaveWork = ({
  work,
  run,
  zipName = "",
  onClear,
  clearLabel = "Another picture",
  onSaved,
  children,
}: {
  /** Describes the settings; another text means that the last result is out of date. */
  work: string;
  /** Does the work; leave out while a setting is missing. */
  run?: () => Promise<readonly (Made & { name: string })[]>;
  zipName?: string;
  onClear: () => void;
  clearLabel?: string;
  /** Called once the file was handed over. */
  onSaved?: () => void;
  /** Options shown beside the button. */
  children?: ReactNode;
}) => {
  const [state, setState] = useState<State>();
  const current = state?.work === work ? state : undefined;
  const busy = current && !current.done && !current.error;

  /** Makes the files and saves them. */
  const save = async () => {
    if (!run) return;
    setState({ work });
    try {
      const made = await run();
      savePictures(made, zipName);
      setState({ work, done: describe(made) });
      onSaved?.();
    } catch (problem) {
      setState({ work, error: (problem as Error).message });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="lg" disabled={!run || busy} onClick={() => void save()}>
          {busy ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Download aria-hidden="true" />
          )}
          Download
        </Button>
        {children}
        <Button variant="ghost" className="ml-auto" onClick={onClear}>
          <Eraser aria-hidden="true" />
          {clearLabel}
        </Button>
      </div>
      <StatusLine error={current?.error} success={current?.done} />
    </div>
  );
};
