"use client";

import { useRef, useState } from "react";
import { Download, Eraser, Plus, Trash2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { BoxEditor } from "../_kit/box-editor";
import {
  paintCovers,
  type Cover,
  type CoverStyle,
  type Rect,
} from "../_kit/cover";
import {
  copyCanvas,
  openPhoto,
  savePhoto,
  type Photo,
  type SaveType,
} from "../_kit/photo";
import { usePastedImage } from "../_kit/use-pasted-image";
import {
  DEFAULT_LOOK,
  isReversible,
  middle,
  restyle,
  type Look,
} from "./logic";

const STYLES = [
  { value: "black", label: "Black" },
  { value: "white", label: "White" },
  { value: "pixels", label: "Pixels" },
  { value: "blur", label: "Blur" },
] as const satisfies readonly { value: CoverStyle; label: string }[];

const SHAPES = [
  { value: "box", label: "Box" },
  { value: "oval", label: "Oval" },
] as const;

const SAVE_TYPES = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
] as const satisfies readonly { value: SaveType; label: string }[];

/** Covers parts of a picture for good and saves it as a new file. */
const BlurImage = () => {
  const [photo, setPhoto] = useState<Photo>();
  const [covers, setCovers] = useState<Cover[]>([]);
  const [past, setPast] = useState<Cover[][]>([]);
  const [selected, setSelected] = useState<number>();
  const [look, setLook] = useState<Look>(DEFAULT_LOOK);
  const [saveType, setSaveType] = useState<SaveType>("jpg");
  const [error, setError] = useState("");
  const nextId = useRef(0);
  /** Counts pictures, so a slow one can't replace a newer one. */
  const turn = useRef(0);

  /** Opens a picture and starts afresh. */
  const open = async (file: File) => {
    const mine = ++turn.current;
    setError("");
    try {
      const next = await openPhoto(file);
      if (mine !== turn.current) return;
      setPhoto(next);
      setSaveType(next.isPhoto ? "jpg" : "png");
      setCovers([]);
      setPast([]);
      setSelected(undefined);
    } catch (problem) {
      if (mine === turn.current)
        setError(problem instanceof Error ? problem.message : String(problem));
    }
  };
  usePastedImage((file) => void open(file));

  /** Keeps the current state for Undo. */
  const remember = () => setPast((states) => [...states, covers]);

  /** Makes a new area with the chosen look. */
  const createCover = (rect: Rect): Cover => ({
    id: nextId.current++,
    ...look,
    ...rect,
  });

  /** Changes the look of the selected area and of the next ones. */
  const changeLook = (change: Partial<Look>) => {
    setLook((current) => ({ ...current, ...change }));
    if (selected === undefined) return;
    remember();
    setCovers(restyle(covers, selected, change));
  };

  /** Paints the areas on a full-size copy and saves it. */
  const save = async () => {
    if (!photo) return;
    const canvas = copyCanvas(photo.canvas);
    const context = canvas.getContext("2d");
    if (!context) return;
    paintCovers(context, covers, 1);
    try {
      downloadBlob(
        await savePhoto(canvas, saveType),
        `${photo.name}-covered.${saveType}`,
      );
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem));
    }
  };

  if (!photo)
    return (
      <div className="space-y-3">
        <FileDrop
          accept="image/*"
          onFiles={([file]) => void open(file)}
          title="Drop a picture here, or paste a screenshot"
          hint="JPG, PNG, WebP and others. It stays on this device."
          className="py-12"
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    );

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Cover with"
          options={STYLES}
          value={look.style}
          onChange={(style) => changeLook({ style })}
        />
        <SegmentedControl
          label="Shape"
          options={SHAPES}
          value={look.round ? "oval" : "box"}
          onChange={(shape) => changeLook({ round: shape === "oval" })}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              remember();
              const cover = createCover(
                middle(photo.canvas.width, photo.canvas.height),
              );
              setCovers([...covers, cover]);
              setSelected(cover.id);
            }}
          >
            <Plus aria-hidden="true" />
            Add an area
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!past.length}
            onClick={() => {
              setCovers(past.at(-1) ?? []);
              setPast(past.slice(0, -1));
              setSelected(undefined);
            }}
          >
            <Undo2 aria-hidden="true" />
            Undo
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={selected === undefined}
            onClick={() => {
              remember();
              setCovers(covers.filter(({ id }) => id !== selected));
              setSelected(undefined);
            }}
          >
            <Trash2 aria-hidden="true" />
            Remove area
          </Button>
        </div>
      </OptionBar>
      <p className="text-sm text-muted">
        Draw over everything that should disappear. Click an area to move it, or
        drag its corner to resize it.
      </p>
      <BoxEditor
        photo={photo.canvas}
        boxes={covers}
        selected={selected}
        onSelect={setSelected}
        onBegin={remember}
        onChange={setCovers}
        createBox={createCover}
        paint={paintCovers}
      />
      {covers.some(({ style }) => isReversible(style)) && (
        <p className="text-sm text-warning">
          Pixels and blur can sometimes be worked back, above all over text and
          numbers. Use black or white for anything that has to stay secret.
        </p>
      )}
      {photo.reduced && (
        <p className="text-sm text-muted">
          This picture is too large for your device, so it was reduced to{" "}
          {photo.canvas.width} × {photo.canvas.height} pixels.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" disabled={!covers.length} onClick={() => void save()}>
          <Download aria-hidden="true" />
          Save picture
        </Button>
        <InlineSelect
          label="as"
          value={saveType}
          options={SAVE_TYPES}
          onChange={setSaveType}
        />
        <Button
          variant="ghost"
          onClick={() => {
            turn.current++;
            setPhoto(undefined);
            setError("");
          }}
        >
          <Eraser aria-hidden="true" />
          Another picture
        </Button>
      </div>
      <p className="text-sm text-muted">
        The saved file is a new picture. The covered parts aren&apos;t in it any
        more, and neither are the location and camera details.
      </p>
    </div>
  );
};

export default BlurImage;
