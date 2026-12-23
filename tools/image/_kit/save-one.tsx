"use client";

import { useState, type ReactNode } from "react";
import { Download, Eraser, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { FORMAT_LABELS } from "./formats";
import type { Made, Recipe } from "./make";
import { nameFiles } from "./picture-list";
import { runJob } from "./run-job";
import { savePictures } from "./save-pictures";
import type { OpenPicture } from "./use-pictures";

type State = { key: string; made?: Made; error?: string };

/** Button that makes one picture when it is pressed, for tools in which every small change would start the work again. */
export const SaveOne = ({
  picture,
  recipe,
  suffix,
  onClear,
  onSaved,
  children,
}: {
  picture: OpenPicture;
  /** What to do; leave out while a setting is missing. */
  recipe?: Recipe;
  suffix: string;
  onClear: () => void;
  /** Called once the file was handed over. */
  onSaved?: () => void;
  /** Options shown beside the button. */
  children?: ReactNode;
}) => {
  const [state, setState] = useState<State>();
  const key = JSON.stringify(recipe);
  const current = state?.key === key ? state : undefined;
  const busy = current && !current.made && !current.error;

  /** Makes the file and saves it. */
  const save = async () => {
    if (!recipe) return;
    setState({ key });
    try {
      const made = await runJob("make", {
        file: picture.file,
        page: picture.page,
        recipe,
      });
      setState({ key, made });
      savePictures(nameFiles([{ picture, made }], suffix), "");
      onSaved?.();
    } catch (problem) {
      setState({ key, error: (problem as Error).message });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          size="lg"
          disabled={!recipe || busy}
          onClick={() => void save()}
        >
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
          Another picture
        </Button>
      </div>
      <StatusLine
        error={current?.error}
        success={
          current?.made &&
          `Saved ${current.made.width} × ${current.made.height} pixels as ${FORMAT_LABELS[current.made.format]}, ${formatBytes(current.made.data.length)}.`
        }
      />
    </div>
  );
};
