"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { reshapeRect, snapRect } from "@/tools/image/_kit/crop-rect";
import { stemOf } from "@/tools/image/_kit/formats";
import { PictureCropper } from "@/tools/image/_kit/picture-cropper";
import { PieceLines } from "@/tools/image/_kit/piece-lines";
import { runJob } from "@/tools/image/_kit/run-job";
import { SaveWork } from "@/tools/image/_kit/save-work";
import { SinglePicture } from "@/tools/image/_kit/single-picture";
import { wholeOf, type Rect, type Size } from "@/tools/image/_kit/size-plan";
import type { OpenPicture } from "@/tools/image/_kit/use-pictures";
import { evenArea, nameOf, planGrid } from "@/tools/image/image-splitter/logic";

import { PartCanvas } from "../_kit/part-canvas";
import { bestCount, MOST_SLIDES, SLIDES, type SlideShape } from "./logic";

const FORMATS = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
] as const;

/** Slides to swipe through, as in a feed. */
const SwipePreview = ({
  picture,
  slides,
  shape,
}: {
  picture: OpenPicture;
  slides: readonly Rect[];
  shape: Size;
}) => {
  const strip = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const current = Math.min(shown, slides.length - 1);

  /** Swipes to a slide. */
  const go = (index: number) => {
    const target = strip.current;
    target?.scrollTo({ left: index * target.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="mx-auto w-full max-w-68 space-y-2">
      <div
        ref={strip}
        role="group"
        aria-label="Preview to swipe through"
        tabIndex={0}
        onScroll={({ currentTarget: { scrollLeft, clientWidth } }) =>
          setShown(Math.round(scrollLeft / clientWidth))
        }
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto rounded-lg border border-border focus-visible:outline-2 focus-visible:outline-ring"
      >
        {slides.map((slide, index) => (
          <PartCanvas
            key={index}
            picture={picture}
            from={slide}
            size={{
              width: 540,
              height: Math.round((540 * shape.height) / shape.width),
            }}
            label={`Slide ${index + 1}`}
            className="block w-full shrink-0 snap-start"
          />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous slide"
          disabled={current === 0}
          onClick={() => go(current - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <span role="status" className="text-sm text-muted tabular-nums">
          {current + 1} of {slides.length}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next slide"
          disabled={current === slides.length - 1}
          onClick={() => go(current + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
};

/** Cuts one opened picture into slides. */
const Splitter = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look, file, page } = picture;
  const size = { width: look.width, height: look.height };
  const [shape, setShape] = useState<SlideShape>("4:5");
  const slide = SLIDES.find(({ value }) => value === shape)!;
  const [count, setCount] = useState(() => bestCount(size, slide));
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const ratio = (count * slide.width) / slide.height;
  const [rect, setRect] = useState<Rect>(() =>
    reshapeRect(wholeOf(size), ratio, size),
  );

  /** Marks the largest area for new settings. */
  const fit = (nextCount: number, nextShape: SlideShape) => {
    const next = SLIDES.find(({ value }) => value === nextShape)!;
    setCount(nextCount);
    setShape(nextShape);
    setRect(
      reshapeRect(wholeOf(size), (nextCount * next.width) / next.height, size),
    );
  };

  const area = evenArea(snapRect(rect, size), count, 1);
  const slides = planGrid(area, count, 1);
  const scale = slide.width / slides[0].width;
  const kept = (area.width * area.height) / (size.width * size.height);

  /** Cuts the slides and numbers them from left to right. */
  const run = async () => {
    const made = await runJob("split", {
      source: { file, page },
      pieces: slides,
      recipe: {
        format,
        quality: format === "png" ? 100 : 92,
        resize: {
          by: "box",
          width: slide.width,
          height: slide.height,
          fit: "stretch",
          enlarge: true,
        },
      },
    });
    return made.map((piece, index) => ({
      ...piece,
      name: `${nameOf(stemOf(file.name), index, made.length, false)}.${piece.format}`,
    }));
  };

  if (!look.preview) return null;
  return (
    <div className="space-y-5">
      <OptionBar>
        <span
          role="group"
          aria-label="Number of slides"
          className="flex items-center gap-1 text-sm"
        >
          <span className="mr-1 text-muted">Slides</span>
          <Button
            variant="secondary"
            size="icon"
            aria-label="One slide less"
            disabled={count <= 2}
            onClick={() => fit(count - 1, shape)}
          >
            <Minus aria-hidden="true" />
          </Button>
          <span
            role="status"
            className="w-8 text-center font-medium tabular-nums"
          >
            {count}
          </span>
          <Button
            variant="secondary"
            size="icon"
            aria-label="One slide more"
            disabled={count >= MOST_SLIDES}
            onClick={() => fit(count + 1, shape)}
          >
            <Plus aria-hidden="true" />
          </Button>
        </span>
        <InlineSelect
          label="Shape"
          value={shape}
          options={SLIDES}
          onChange={(next) =>
            fit(
              bestCount(
                size,
                SLIDES.find(({ value }) => value === next)!,
              ),
              next,
            )
          }
        />
      </OptionBar>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0 space-y-3">
          <PictureCropper
            picture={look.preview}
            size={size}
            rect={rect}
            ratio={ratio}
            onChange={setRect}
          >
            <PieceLines area={area} pieces={slides} />
          </PictureCropper>
          <p className="text-sm text-muted tabular-nums">
            The slides use {Math.round(kept * 100)}% of the picture. Move the
            marked area so that no line runs through a face or a word.
          </p>
          {scale > 1.05 && (
            <p className="text-sm text-warning">
              The slides are enlarged {scale.toFixed(1)} times, so they get
              softer. Use a larger picture or fewer slides.
            </p>
          )}
        </div>
        <SwipePreview picture={picture} slides={slides} shape={slide} />
      </div>
      <SaveWork
        work={JSON.stringify([slides, shape, format])}
        run={run}
        zipName={`${stemOf(file.name)}-carousel.zip`}
        onClear={clear}
      >
        <InlineSelect
          label="Save as"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        <span className="text-sm text-muted tabular-nums">
          {count} slides of {slide.width} × {slide.height} pixels
        </span>
      </SaveWork>
    </div>
  );
};

/** Carousel Splitter: cuts a wide picture into slides that join without a seam. */
const CarouselSplitter = () => (
  <SinglePicture title="Drop a wide picture to turn into slides">
    {(picture, clear) => (
      <Splitter key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default CarouselSplitter;
