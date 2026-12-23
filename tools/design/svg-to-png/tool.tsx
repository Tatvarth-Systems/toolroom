"use client";

import { useMemo, useState } from "react";
import { Download, FolderArchive } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { createZip } from "@/tools/data/_table/zip";
import { useAsyncValue } from "@/tools/developer/_kit/use-async-value";
import { savePhoto } from "@/tools/security/_kit/photo";

import { CHECKERBOARD } from "../_kit/css";
import { exactSvgUrl, loadSvg } from "../_kit/draw-svg";
import { MAX_SIDE } from "../_kit/sides";
import { resizeSvg, svgSize, withNamespaces, type SvgSize } from "../_kit/svg";
import { SvgInput, useSvgSource } from "../_kit/svg-source";
import { readSize, scaleName, sizeText, startSize, times } from "./logic";

const FORMATS = [
  { value: "png", label: "PNG" },
  { value: "jpg", label: "JPG" },
] as const;

const FACTORS = [1, 2, 3, 4] as const;
const WIDTHS = [256, 512, 1024, 2048] as const;

/** Turns SVG files into sharp pictures at any size. */
const SvgToPng = () => {
  const { source, svg, name } = useSvgSource();
  const [typed, setTyped] = useState<{
    side: "width" | "height";
    text: string;
  }>();
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [filled, setFilled] = useState(false);
  const [color, setColor] = useState("#ffffff");
  const [failed, setFailed] = useState(false);

  const original = svgSize(svg);
  const size =
    original &&
    (typed ? readSize(original, typed.side, typed.text) : startSize(original));
  const works = useAsyncValue(
    useMemo(
      () =>
        svgSize(svg)
          ? () =>
              loadSvg(withNamespaces(svg), exactSvgUrl).then(
                () => true,
                () => false,
              )
          : null,
      [svg],
    ),
  );
  const background = filled || format === "jpg" ? color : undefined;

  /** Draws the picture at one size and returns it as a file. */
  const render = async ({ width, height }: SvgSize): Promise<Blob> => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    if (background) {
      context.fillStyle = background;
      context.fillRect(0, 0, width, height);
    }
    const image = await loadSvg(resizeSvg(svg, { width, height }), exactSvgUrl);
    context.drawImage(image, 0, 0, width, height);
    return savePhoto(canvas, format);
  };

  /** Runs a download and tells the visitor when it fails. */
  const attempt = async (save: () => Promise<void>) => {
    try {
      await save();
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  /** Saves one picture at the chosen size. */
  const saveOne = async () => {
    if (!size) return;
    downloadBlob(
      await render(size),
      `${name}-${size.width}x${size.height}.${format}`,
    );
  };

  /** Saves the original size, twice and three times that, as apps and websites use them. */
  const saveSet = async () => {
    if (!original) return;
    const entries = await Promise.all(
      [1, 2, 3].map(async (factor) => ({
        name: scaleName(name, factor, format),
        data: new Uint8Array(
          await (await render(times(original, factor))).arrayBuffer(),
        ),
      })),
    );
    downloadBlob(
      new Blob([createZip(entries) as BlobPart], { type: "application/zip" }),
      `${name}-${format}.zip`,
    );
  };

  /** Shows what was typed for a side, or what follows from the other one. */
  const shown = (side: "width" | "height"): string =>
    typed?.side === side ? typed.text : size ? String(size[side]) : "";

  return (
    <div className="space-y-6">
      <SvgInput source={source} />
      {(!original || works === false) && (
        <p role="alert" className="text-sm text-danger">
          {original
            ? "The browser can't draw this SVG. A tag may be left open, or the end may be missing."
            : "This isn't SVG code. It should start with <svg."}
        </p>
      )}
      {original && works && (
        <>
          <div
            role="img"
            aria-label="Preview of the picture"
            className="h-72 rounded-card border border-border-strong"
            style={{ background: CHECKERBOARD }}
          >
            <div
              className="mx-auto h-full max-w-full"
              style={{
                aspectRatio: `${original.width} / ${original.height}`,
                background: `url("${exactSvgUrl(withNamespaces(svg))}") center / contain no-repeat ${background ?? "transparent"}`,
              }}
            />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-5 sm:max-w-md">
              {(["width", "height"] as const).map((side) => (
                <NumberField
                  key={side}
                  label={side === "width" ? "Width" : "Height"}
                  suffix="px"
                  value={shown(side)}
                  onChange={(text) => setTyped({ side, text })}
                />
              ))}
            </div>
            {!size && (
              <p role="alert" className="text-sm text-danger">
                Enter a whole number. Neither side can be longer than {MAX_SIDE}
                px.
              </p>
            )}
            <div
              role="group"
              aria-label="Common sizes"
              className="flex flex-wrap gap-2"
            >
              {FACTORS.map((factor) => (
                <Button
                  key={factor}
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setTyped({
                      side: "width",
                      text: String(times(original, factor).width),
                    })
                  }
                >
                  {factor}×
                </Button>
              ))}
              {WIDTHS.map((width) => (
                <Button
                  key={width}
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setTyped({ side: "width", text: String(width) })
                  }
                >
                  {width}px wide
                </Button>
              ))}
            </div>
            <p className="text-sm text-muted">
              Size in the file: {sizeText(original)}px
              {size && `. Saved at ${sizeText(size)}px`}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SegmentedControl
              label="Format"
              options={FORMATS}
              value={format}
              onChange={setFormat}
            />
            {format === "png" && (
              <Checkbox
                label="Fill the background"
                checked={filled}
                onChange={(event) => setFilled(event.target.checked)}
              />
            )}
          </div>
          {background && (
            <ColorField
              label="Background"
              value={color}
              onChange={setColor}
              className="sm:max-w-xs"
            />
          )}
          <div className="flex flex-wrap gap-3">
            <Button disabled={!size} onClick={() => void attempt(saveOne)}>
              <Download aria-hidden="true" />
              Save {format.toUpperCase()}
            </Button>
            <Button
              variant="secondary"
              onClick={() => void attempt(saveSet)}
              disabled={
                Math.max(original.width, original.height) * 3 > MAX_SIDE
              }
            >
              <FolderArchive aria-hidden="true" />
              Save 1×, 2× and 3× as ZIP
            </Button>
          </div>
          {failed && (
            <p role="alert" className="text-sm text-danger">
              The picture couldn&apos;t be made. Try a smaller size.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default SvgToPng;
