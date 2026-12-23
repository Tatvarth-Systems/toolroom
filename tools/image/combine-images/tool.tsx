"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";
import { makeSamplePictures } from "@/tools/pdf/images-to-pdf/sample";

import { FormatSelect } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureOrder } from "../_kit/picture-order";
import { runJob } from "../_kit/run-job";
import { SaveWork } from "../_kit/save-work";
import { MAX_SIDE, wholeOf } from "../_kit/size-plan";
import { MOST_PIXELS, scaleLayout, scaleToFit } from "../_kit/tiles";
import { TilesCanvas } from "../_kit/tiles-canvas";
import { useJob } from "../_kit/use-job";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { cutRepeats, planCombine, type CombineOptions } from "./logic";

const WAYS = [
  { value: "down", label: "Below each other" },
  { value: "across", label: "Side by side" },
] as const;

const MATCHES = {
  down: [
    { value: "largest", label: "As wide as the widest" },
    { value: "smallest", label: "As wide as the narrowest" },
    { value: "none", label: "Leave as they are" },
  ],
  across: [
    { value: "largest", label: "As high as the highest" },
    { value: "smallest", label: "As high as the lowest" },
    { value: "none", label: "Leave as they are" },
  ],
} as const;

const ALIGNS = {
  down: [
    { value: "start", label: "Left" },
    { value: "center", label: "Middle" },
    { value: "end", label: "Right" },
  ],
  across: [
    { value: "start", label: "Top" },
    { value: "center", label: "Middle" },
    { value: "end", label: "Bottom" },
  ],
} as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#111827", label: "Black" },
  { value: "#e5e7eb", label: "Light gray" },
] as const;

/** Combine Images: puts pictures below each other or side by side, and joins scrolled screenshots. */
const CombineImages = () => {
  const pictures = usePictures({ preview: 1600 });
  const [way, setWay] = useState<CombineOptions["way"]>("down");
  const [match, setMatch] = useState<CombineOptions["match"]>("largest");
  const [align, setAlign] = useState<CombineOptions["align"]>("center");
  const [gap, setGap] = useState(0);
  const [margin, setMargin] = useState(0);
  const [background, setBackground] = useState("#ffffff");
  const [isScrolled, setIsScrolled] = useState(false);
  const [format, setFormat] = useState<FormatChoice>("jpg");

  const open = pictures.entries.filter(isOpen);
  const isOpening = pictures.entries.some(({ look, error }) => !look && !error);
  const sources = open.map(({ file, page }) => ({ file, page }));
  const ids = open.map(({ id }) => id).join();
  const isJoining = isScrolled && way === "down" && open.length > 1;
  const found = useJob(
    "seams",
    isJoining && !isOpening ? { sources } : undefined,
    ids,
  );
  const seams = (isJoining && found.output) || [];
  const isReady = !isOpening && (!isJoining || found.output !== undefined);

  const sizes = open.map(({ look: { width, height } }) => ({ width, height }));
  const plan =
    open.length > 0
      ? planCombine(isJoining ? cutRepeats(sizes, seams) : sizes.map(wholeOf), {
          way,
          match,
          align,
          gap,
          margin,
          background,
        })
      : undefined;
  const scale = plan ? scaleToFit(plan.size, MAX_SIDE, MOST_PIXELS) : 1;
  const layout = plan && (scale < 1 ? scaleLayout(plan, scale) : plan);

  /** Makes the picture at its full size. */
  const run = async (what: NonNullable<typeof layout>) => {
    const made = await runJob("compose", {
      sources,
      layout: what,
      recipe: { format, quality: format === "png" ? 100 : 92 },
    });
    return [{ ...made, name: `combined.${made.format}` }];
  };

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop the pictures to combine"
        makeSample={makeSamplePictures}
      />
    );

  return (
    <div className="space-y-5">
      <PictureOrder pictures={pictures} />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SegmentedControl
          label="Direction"
          value={way}
          options={WAYS}
          onChange={setWay}
        />
        {way === "down" && (
          <Checkbox
            label="Scrolled screenshots: cut out what repeats"
            checked={isScrolled}
            onChange={(event) => setIsScrolled(event.target.checked)}
          />
        )}
      </div>
      {isJoining && (
        <p role="status" className="text-sm text-muted">
          {found.error ??
            (found.output
              ? seams.every(Boolean)
                ? `Repeated parts found at all ${pluralize(seams.length, "seam")} and cut out.`
                : `Nothing repeated between ${seams
                    .flatMap((seam, index) =>
                      seam ? [] : [`${index + 1} and ${index + 2}`],
                    )
                    .join(
                      ", ",
                    )}. Check the order, and that the screenshots overlap.`
              : "Looking for repeated parts…")}
        </p>
      )}
      <OptionBar>
        <InlineSelect
          label="Size"
          value={match}
          options={MATCHES[way]}
          onChange={setMatch}
        />
        {match === "none" && (
          <InlineSelect
            label="Line up"
            value={align}
            options={ALIGNS[way]}
            onChange={setAlign}
          />
        )}
        {(gap > 0 || margin > 0 || match === "none") && (
          <ColorChoice
            label="Color between"
            value={background}
            colors={COLORS}
            onChange={setBackground}
          />
        )}
      </OptionBar>
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <Slider
          label="Space between"
          unit=" px"
          min={0}
          max={200}
          value={gap}
          onChange={setGap}
        />
        <Slider
          label="Space around"
          unit=" px"
          min={0}
          max={200}
          value={margin}
          onChange={setMargin}
        />
      </div>
      {layout && (
        <>
          <div className="flex max-h-[65vh] justify-center overflow-auto rounded-lg border border-border bg-surface-muted p-3">
            <TilesCanvas
              pictures={open}
              layout={layout}
              longest={way === "down" ? 6000 : 2400}
              className={
                way === "down"
                  ? "h-fit w-full max-w-md"
                  : "h-fit max-h-80 max-w-full"
              }
            />
          </div>
          <p className="text-sm text-muted tabular-nums">
            {layout.size.width} × {layout.size.height} pixels
            {scale < 1 &&
              `, reduced to ${Math.round(scale * 100)}% because picture files and devices have a limit`}
          </p>
        </>
      )}
      <SaveWork
        work={JSON.stringify([ids, layout, format])}
        run={layout && isReady ? () => run(layout) : undefined}
        onClear={pictures.clear}
        clearLabel="Start over"
      >
        <FormatSelect value={format} onChange={setFormat} without={["same"]} />
      </SaveWork>
    </div>
  );
};

export default CombineImages;
