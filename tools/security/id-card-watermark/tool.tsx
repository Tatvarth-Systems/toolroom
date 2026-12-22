"use client";

import { useCallback, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { paintCovers, type Cover } from "../_kit/cover";
import {
  CoverButtons,
  CoverEditor,
  PhotoDrop,
  PhotoSave,
} from "../_kit/cover-editor";
import { useCovers } from "../_kit/use-covers";
import {
  markText,
  paintMark,
  type Colour,
  type Size,
  type Strength,
} from "./logic";

const LOOK = { style: "black", round: false } as const;

const COLOUR_OPTIONS = [
  { value: "grey", label: "Grey" },
  { value: "red", label: "Red" },
  { value: "blue", label: "Blue" },
] as const satisfies readonly { value: Colour; label: string }[];
const STRENGTH_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "medium", label: "Medium" },
  { value: "strong", label: "Strong" },
] as const satisfies readonly { value: Strength; label: string }[];
const SIZE_OPTIONS = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
] as const satisfies readonly { value: Size; label: string }[];

/** Writes what a copy of an ID is for all over it, and covers details first if wanted. */
const IdCardWatermark = () => {
  const editor = useCovers();
  const [purpose, setPurpose] = useState("");
  const [dated, setDated] = useState(true);
  const [today] = useState(() =>
    new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  );
  const [colour, setColour] = useState<Colour>("grey");
  const [strength, setStrength] = useState<Strength>("medium");
  const [size, setSize] = useState<Size>("medium");
  const text = markText(purpose, dated ? today : undefined);
  /** Paints the covers first, so that the text runs over them too. */
  const paint = useCallback(
    (
      context: CanvasRenderingContext2D,
      covers: readonly Cover[],
      scale: number,
    ) => {
      paintCovers(context, covers, scale);
      paintMark(context, { text, colour, strength, size });
    },
    [text, colour, strength, size],
  );

  if (!editor.photo)
    return (
      <PhotoDrop editor={editor} title="Drop a photo or scan of the ID here" />
    );

  return (
    <div className="space-y-4">
      <TextField
        label="Who gets this copy, and what for?"
        value={purpose}
        onChange={setPurpose}
        maxLength={80}
        placeholder="rental agreement, Sharma Properties"
        hint={
          text
            ? `The copy will say: ${text}`
            : "“Only for” is put in front of it."
        }
      />
      <OptionBar>
        <Checkbox
          label="Add today's date"
          checked={dated}
          onChange={() => setDated(!dated)}
        />
        <InlineSelect
          label="Colour"
          value={colour}
          options={COLOUR_OPTIONS}
          onChange={setColour}
        />
        <InlineSelect
          label="Strength"
          value={strength}
          options={STRENGTH_OPTIONS}
          onChange={setStrength}
        />
        <InlineSelect
          label="Size"
          value={size}
          options={SIZE_OPTIONS}
          onChange={setSize}
        />
        <div className="flex flex-wrap gap-2">
          <CoverButtons editor={editor} />
        </div>
      </OptionBar>
      <p className="text-sm text-muted">
        Draw on the picture to black out what the other side doesn&apos;t need,
        such as part of the number.
      </p>
      <CoverEditor editor={editor} look={LOOK} paint={paint} />
      <PhotoSave
        editor={editor}
        paint={paint}
        suffix="watermarked"
        disabled={!text}
      />
      {!text && (
        <p className="text-sm text-muted">
          Fill in who the copy is for to save it.
        </p>
      )}
    </div>
  );
};

export default IdCardWatermark;
