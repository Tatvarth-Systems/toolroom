"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { downloadBlob } from "@/lib/download";
import { savePhoto } from "@/tools/security/_kit/photo";

import { MAX_SIDE, readSide } from "./sides";

const SIZES = [
  { value: "1920x1080", label: "Full HD screen, 1920 × 1080" },
  { value: "2560x1440", label: "Large screen, 2560 × 1440" },
  { value: "1080x1920", label: "Phone or story, 1080 × 1920" },
  { value: "1080x1080", label: "Square post, 1080 × 1080" },
  { value: "1200x630", label: "Link preview, 1200 × 630" },
  { value: "custom", label: "Other size" },
];

/** Lets the visitor choose a size and saves a picture drawn at that size as PNG. */
export const ImageDownload = ({
  draw,
  filename,
}: {
  /** Draws the picture. The canvas already has the chosen size. */
  draw: (
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => void | Promise<void>;
  /** Name of the file without its ending. */
  filename: string;
}) => {
  const [size, setSize] = useState(SIZES[0].value);
  const [custom, setCustom] = useState({ width: "1600", height: "900" });
  const [failed, setFailed] = useState(false);
  const [width, height] = (
    size === "custom" ? [custom.width, custom.height] : size.split("x")
  ).map(readSide);

  /** Draws the picture at full size and hands it over as a file. */
  const save = async () => {
    if (!width || !height) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      await draw(canvas.getContext("2d")!, width, height);
      downloadBlob(
        await savePhoto(canvas, "png"),
        `${filename}-${width}x${height}.png`,
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          label="Save as an image"
          options={SIZES}
          value={size}
          onChange={setSize}
          className="w-full sm:w-64"
        />
        {size === "custom" &&
          (["width", "height"] as const).map((side) => (
            <NumberField
              key={side}
              label={side === "width" ? "Width" : "Height"}
              suffix="px"
              value={custom[side]}
              onChange={(value) => setCustom({ ...custom, [side]: value })}
              className="w-28"
            />
          ))}
        <Button
          variant="secondary"
          className="h-10"
          disabled={!width || !height}
          onClick={() => void save()}
        >
          <Download aria-hidden="true" />
          Save PNG
        </Button>
      </div>
      {(!width || !height) && (
        <p role="alert" className="text-sm text-danger">
          Enter whole numbers from 1 to {MAX_SIDE}.
        </p>
      )}
      {failed && (
        <p role="alert" className="text-sm text-danger">
          The picture couldn&apos;t be made. Try a smaller size.
        </p>
      )}
    </div>
  );
};
