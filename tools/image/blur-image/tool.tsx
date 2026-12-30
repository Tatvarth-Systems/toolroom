"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { OptionBar } from "@/tools/data/_table/controls";
import { paintCovers, type CoverStyle } from "@/tools/security/_kit/cover";
import {
  CoverButtons,
  CoverEditor,
  PhotoDrop,
  PhotoSave,
} from "@/tools/security/_kit/cover-editor";
import { useCovers } from "@/tools/security/_kit/use-covers";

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

/** Covers parts of a picture for good and saves it as a new file. */
const BlurImage = () => {
  const [look, setLook] = useState<Look>(DEFAULT_LOOK);
  const editor = useCovers();
  const { photo, covers, selected } = editor;

  /** Changes the look of the selected area and of the next ones. */
  const changeLook = (change: Partial<Look>) => {
    setLook((current) => ({ ...current, ...change }));
    if (selected === undefined) return;
    editor.change(restyle(covers, selected, change));
  };

  if (!photo) return <PhotoDrop editor={editor} />;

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
            onClick={() =>
              editor.add({
                ...look,
                ...middle(photo.canvas.width, photo.canvas.height),
              })
            }
          >
            <Plus aria-hidden="true" />
            Add an area
          </Button>
          <CoverButtons editor={editor} />
        </div>
      </OptionBar>
      <p className="text-sm text-muted">
        Draw over everything that should disappear. Click an area to move it, or
        drag its corner to resize it.
      </p>
      <CoverEditor editor={editor} look={look} paint={paintCovers} />
      {covers.some(({ style }) => isReversible(style)) && (
        <p className="text-sm text-warning">
          Pixels and blur can sometimes be worked back, above all over text and
          numbers. Use black or white for anything that has to stay secret.
        </p>
      )}
      <PhotoSave
        editor={editor}
        paint={paintCovers}
        suffix="covered"
        disabled={!covers.length}
      />
      <p className="text-sm text-muted">
        The saved file is a new picture. The covered parts aren&apos;t in it any
        more, and neither are the location and camera details.
      </p>
    </div>
  );
};

export default BlurImage;
