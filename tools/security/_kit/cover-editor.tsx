"use client";

import { Download, Eraser, Trash2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { InlineSelect } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { BoxEditor } from "./box-editor";
import type { Cover } from "./cover";
import { copyCanvas, savePhoto, type SaveType } from "./photo";
import type { CoversState } from "./use-covers";

type Paint = (
  context: CanvasRenderingContext2D,
  covers: readonly Cover[],
  scale: number,
) => void;

const SAVE_TYPES = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
] as const satisfies readonly { value: SaveType; label: string }[];

/** Shows what went wrong with a picture. */
const PhotoError = ({ error }: { error: string }) =>
  error && (
    <p role="alert" className="text-sm text-danger">
      {error}
    </p>
  );

/** Asks for a picture, by drop, choice or paste. */
export const PhotoDrop = ({
  editor,
  title = "Drop a picture here, or paste a screenshot",
}: {
  editor: CoversState;
  title?: string;
}) => (
  <div className="space-y-3">
    <FileDrop
      accept="image/*,.heic,.heif"
      onFiles={([file]) => void editor.open(file)}
      title={title}
      hint="JPG, PNG, WebP and others. It stays on this device."
      className="py-12"
    />
    <PhotoError error={editor.error} />
  </div>
);

/** Undo and Remove area. */
export const CoverButtons = ({ editor }: { editor: CoversState }) => (
  <>
    <Button
      variant="ghost"
      size="sm"
      disabled={!editor.canUndo}
      onClick={editor.undo}
    >
      <Undo2 aria-hidden="true" />
      Undo
    </Button>
    <Button
      variant="ghost"
      size="sm"
      disabled={editor.selected === undefined}
      onClick={editor.removeSelected}
    >
      <Trash2 aria-hidden="true" />
      Remove area
    </Button>
  </>
);

/** The picture itself, on which covers with the given look can be drawn. */
export const CoverEditor = ({
  editor,
  look,
  paint,
}: {
  editor: CoversState;
  look: Pick<Cover, "style" | "round">;
  paint: Paint;
}) =>
  editor.photo && (
    <BoxEditor
      photo={editor.photo.canvas}
      boxes={editor.covers}
      selected={editor.selected}
      onSelect={editor.setSelected}
      onBegin={editor.remember}
      onChange={editor.setCovers}
      createBox={(rect) => editor.create({ ...look, ...rect })}
      paint={paint}
    />
  );

/** Save button that paints on a full-size copy, with the file type and a way to start over. */
export const PhotoSave = ({
  editor,
  paint,
  suffix,
  disabled,
}: {
  editor: CoversState;
  paint: Paint;
  /** Goes behind the name of the file. */
  suffix: string;
  disabled: boolean;
}) => {
  const { photo, covers, saveType } = editor;
  if (!photo) return null;

  /** Paints everything at full size and saves it as a new file. */
  const save = async () => {
    const canvas = copyCanvas(photo.canvas);
    const context = canvas.getContext("2d");
    if (!context) return;
    paint(context, covers, 1);
    try {
      downloadBlob(
        await savePhoto(canvas, saveType),
        `${photo.name}-${suffix}.${saveType}`,
      );
    } catch (problem) {
      editor.setError(
        problem instanceof Error ? problem.message : String(problem),
      );
    }
  };

  return (
    <>
      {photo.reduced && (
        <p className="text-sm text-muted">
          This picture is too large for your device, so it was reduced to{" "}
          {photo.canvas.width} × {photo.canvas.height} pixels.
        </p>
      )}
      <PhotoError error={editor.error} />
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" disabled={disabled} onClick={() => void save()}>
          <Download aria-hidden="true" />
          Save picture
        </Button>
        <InlineSelect
          label="as"
          value={saveType}
          options={SAVE_TYPES}
          onChange={editor.setSaveType}
        />
        <Button variant="ghost" onClick={editor.close}>
          <Eraser aria-hidden="true" />
          Another picture
        </Button>
      </div>
    </>
  );
};
