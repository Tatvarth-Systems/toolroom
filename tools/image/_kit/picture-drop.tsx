"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { makeSampleFile } from "./sample";
import type { PicturesState } from "./use-pictures";

/** Asks for pictures by drop, choice or paste, with a sample to try the tool on. */
export const PictureDrop = ({
  pictures,
  title,
  hint = "JPG, PNG, WebP, HEIC, AVIF, TIFF, GIF and BMP. Pasting works too.",
  accept = "image/*,.heic,.heif,.tif,.tiff",
  multiple = true,
  compact = false,
  makeSample = makeSampleFile,
}: {
  pictures: PicturesState;
  title: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  /** For adding more, once there are pictures. */
  compact?: boolean;
  /** Draws the sample; `false` when the browser can't write the format. */
  makeSample?: false | (() => Promise<File | File[]>);
}) => {
  const [drawing, setDrawing] = useState(false);

  /** Draws the sample and opens it like any other picture. */
  const trySample = async () => {
    if (!makeSample) return;
    setDrawing(true);
    pictures.add([await makeSample()].flat());
    setDrawing(false);
  };

  return (
    <div className="space-y-3">
      <FileDrop
        accept={accept}
        multiple={multiple}
        onFiles={pictures.add}
        title={title}
        hint={hint}
        className={compact ? "py-4" : "py-12"}
      />
      {!compact && makeSample && (
        <p className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
          No picture at hand?
          <Button
            variant="secondary"
            size="sm"
            disabled={drawing}
            onClick={() => void trySample()}
          >
            <ImageIcon aria-hidden="true" />
            Try a sample
          </Button>
        </p>
      )}
    </div>
  );
};
