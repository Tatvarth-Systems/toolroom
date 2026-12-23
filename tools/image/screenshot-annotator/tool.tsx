"use client";

import { useState } from "react";
import {
  Circle,
  Clipboard,
  Grid2x2,
  Highlighter,
  MousePointer2,
  MoveUpRight,
  Pencil,
  Slash,
  Square,
  SquareDashed,
  Type,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";

import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import type { Recipe } from "../_kit/make";
import { MarkEditor } from "../_kit/mark-editor";
import { MarkActions, MarkFields } from "../_kit/mark-fields";
import type { Mark } from "../_kit/marks";
import { runJob } from "../_kit/run-job";
import { SaveOne } from "../_kit/save-one";
import { toBlob } from "../_kit/save-pictures";
import { SinglePicture } from "../_kit/single-picture";
import { useMarks, type MarkTool } from "../_kit/use-marks";
import type { OpenPicture } from "../_kit/use-pictures";
import { makeScreenshotSample } from "./sample";

/** Shows a number in a circle, like the marks it stands for. */
const StepIcon = () => (
  <span
    aria-hidden="true"
    className="flex size-4 items-center justify-center rounded-full border border-current text-[0.625rem] font-bold"
  >
    1
  </span>
);

const TOOLS: readonly {
  tool: MarkTool;
  label: string;
  icon: LucideIcon | typeof StepIcon;
  hint: string;
}[] = [
  {
    tool: "select",
    label: "Select",
    icon: MousePointer2,
    hint: "Click something to change it. Drag it to move it.",
  },
  {
    tool: "arrow",
    label: "Arrow",
    icon: MoveUpRight,
    hint: "Drag from the start to the thing you point at.",
  },
  {
    tool: "step",
    label: "Step",
    icon: StepIcon,
    hint: "Click once for each step. The numbers count up by themselves.",
  },
  {
    tool: "text",
    label: "Text",
    icon: Type,
    hint: "Click where the text should go, then type it below.",
  },
  {
    tool: "box",
    label: "Box",
    icon: Square,
    hint: "Drag a frame around what matters.",
  },
  {
    tool: "oval",
    label: "Oval",
    icon: Circle,
    hint: "Drag an oval around what matters.",
  },
  {
    tool: "highlight",
    label: "Highlight",
    icon: Highlighter,
    hint: "Drag over a line of text to mark it.",
  },
  {
    tool: "pen",
    label: "Pen",
    icon: Pencil,
    hint: "Draw freely with mouse, finger or stylus.",
  },
  {
    tool: "line",
    label: "Line",
    icon: Slash,
    hint: "Drag from one end to the other.",
  },
  {
    tool: "pixels",
    label: "Pixelate",
    icon: Grid2x2,
    hint: "Drag over faces or names. For passwords and numbers, use Cover.",
  },
  {
    tool: "cover",
    label: "Cover",
    icon: SquareDashed,
    hint: "Drag a solid box over whatever nobody may read.",
  },
];

/** Button that puts the finished picture on the clipboard, ready to be pasted into a chat or document. */
const CopyButton = ({
  picture,
  recipe,
  onCopied,
}: {
  picture: OpenPicture;
  recipe: Recipe;
  onCopied: () => void;
}) => {
  const key = JSON.stringify(recipe);
  const [state, setState] = useState<{
    key: string;
    busy?: boolean;
    error?: string;
  }>();
  const now = state?.key === key ? state : undefined;
  /** Makes a PNG, since that is what every clipboard takes. */
  const copy = async () => {
    setState({ key, busy: true });
    try {
      if (typeof ClipboardItem === "undefined")
        throw new Error(
          "This browser can't copy pictures. Download it instead.",
        );
      const made = runJob("make", {
        file: picture.file,
        page: picture.page,
        recipe: { ...recipe, format: "png", quality: 100 },
      }).then(toBlob);
      // Safari wants the promise itself, given within the click.
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": made }),
      ]);
      setState({ key });
      onCopied();
    } catch (problem) {
      setState({
        key,
        error:
          problem instanceof DOMException
            ? "The browser didn't allow copying. Download the picture instead."
            : (problem as Error).message,
      });
    }
  };
  return (
    <>
      <Button
        variant="secondary"
        size="lg"
        disabled={now?.busy}
        onClick={() => void copy()}
      >
        <Clipboard aria-hidden="true" />
        {now?.busy ? "Copying…" : now && !now.error ? "Copied" : "Copy"}
      </Button>
      {now?.error && <StatusLine error={now.error} />}
    </>
  );
};

/** Draws on one opened screenshot. */
const Annotator = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const state = useMarks({ size, firstTool: "arrow" });
  const [format, setFormat] = useState<FormatChoice>("same");
  const [saved, setSaved] = useState<readonly Mark[]>(state.marks);
  useLeaveWarning(state.marks !== saved);
  const recipe: Recipe = {
    dress: { marks: state.marks },
    format,
    quality: fineQuality(format, look.format),
  };

  if (!look.preview) return null;
  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-lg border border-border bg-surface-muted/40 p-2">
        <div
          role="toolbar"
          aria-label="Tools"
          className="flex flex-wrap items-center gap-1"
        >
          {TOOLS.map(({ tool, label, icon: Icon }) => (
            <Button
              key={tool}
              variant={tool === state.tool ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={tool === state.tool}
              className={
                tool === state.tool ? "border-accent bg-accent-soft" : ""
              }
              onClick={() => state.take(tool)}
            >
              <Icon aria-hidden="true" />
              {label}
            </Button>
          ))}
          <span className="ml-auto">
            <MarkActions state={state} size={size} />
          </span>
        </div>
        <p className="px-2 text-sm text-muted">
          {TOOLS.find(({ tool }) => tool === state.tool)?.hint}
        </p>
      </div>
      <MarkEditor picture={look.preview} size={size} state={state} />
      <MarkFields state={state} size={size} />
      <SaveOne
        picture={picture}
        recipe={recipe}
        suffix="marked"
        onClear={clear}
        onSaved={() => setSaved(state.marks)}
      >
        <CopyButton
          picture={picture}
          recipe={recipe}
          onCopied={() => setSaved(state.marks)}
        />
        <FormatSelect value={format} onChange={setFormat} />
      </SaveOne>
    </div>
  );
};

/** Screenshot Annotator: puts arrows, numbered steps, text and covers on a screenshot. */
const ScreenshotAnnotator = () => (
  <SinglePicture
    title="Paste a screenshot, or drop one here"
    preview={2000}
    makeSample={makeScreenshotSample}
  >
    {(picture, clear) => (
      <Annotator key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default ScreenshotAnnotator;
