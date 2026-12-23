"use client";

import { useState } from "react";
import { Type } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OptionBar } from "@/tools/data/_table/controls";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";

import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import { MarkEditor } from "../_kit/mark-editor";
import { MarkActions, MarkFields } from "../_kit/mark-fields";
import type { Mark } from "../_kit/marks";
import { SaveOne } from "../_kit/save-one";
import { SinglePicture } from "../_kit/single-picture";
import {
  makeMark,
  MARK_STYLE,
  useMarks,
  type MarkStyle,
} from "../_kit/use-marks";
import type { OpenPicture } from "../_kit/use-pictures";

/** White letters with a dark edge can be read on any photo. */
const STYLE: MarkStyle = {
  ...MARK_STYLE,
  colors: { ...MARK_STYLE.colors, text: "#ffffff" },
  letters: 9,
  align: "center",
  groundColor: "#000000",
};

/** Writes on one opened picture. */
const Writer = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const middle = { x: size.width / 2, y: size.height / 2 };
  const state = useMarks({
    size,
    style: STYLE,
    start: (style) => [makeMark("text", middle, 1, size, style)],
  });
  const [format, setFormat] = useState<FormatChoice>("same");
  const [saved, setSaved] = useState<readonly Mark[]>(state.marks);
  useLeaveWarning(state.marks !== saved);

  if (!look.preview) return null;
  return (
    <div className="space-y-5">
      <OptionBar>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            state.add(
              state.make("text", {
                x: middle.x,
                // Lies below the last one, and starts again at the top when there is no room.
                y: size.height * (0.2 + ((state.marks.length * 0.15) % 0.7)),
              }),
            )
          }
        >
          <Type aria-hidden="true" />
          Add text
        </Button>
        <MarkActions state={state} size={size} />
        <span className="text-sm text-muted">
          Drag a text to move it, and its dot to resize it.
        </span>
      </OptionBar>
      <MarkEditor picture={look.preview} size={size} state={state} />
      <MarkFields state={state} size={size} />
      <SaveOne
        picture={picture}
        recipe={{
          dress: { marks: state.marks },
          format,
          quality: fineQuality(format, look.format),
        }}
        suffix="text"
        onClear={clear}
        onSaved={() => setSaved(state.marks)}
      >
        <FormatSelect value={format} onChange={setFormat} />
      </SaveOne>
    </div>
  );
};

/** Add Text to Image: writes one or more texts on a picture. */
const AddTextToImage = () => (
  <SinglePicture title="Drop the picture to write on">
    {(picture, clear) => (
      <Writer key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default AddTextToImage;
