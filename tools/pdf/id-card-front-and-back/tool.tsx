"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { loadRaster } from "../_kit/as-pictures";
import type { OutputFile } from "../_kit/document";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import { MM, paperSize, readMm, toPoints } from "../_kit/paper";
import type { Box } from "../_kit/placement";
import { TaskBar } from "../_kit/run-bar";
import { runJob } from "../_kit/run-job";
import type { Task } from "../_kit/use-task";
import {
  cutCard,
  drawSampleSide,
  forPreview,
  type CardSide,
} from "./card-picture";
import {
  CARDS,
  mostCopies,
  placeCards,
  type CardName,
  type CardOptions,
} from "./plan";
import { SideSlot } from "./side-slot";
import { isUsable } from "./warp";

const CARD_OPTIONS = [...CARDS, { value: "own", label: "Own size" }] as const;

const PAPERS = [
  { value: "a4", label: "A4" },
  { value: "letter", label: "US Letter" },
] as const;

const SCALES = [
  { value: "100", label: "Real size" },
  { value: "150", label: "150%" },
  { value: "200", label: "200%" },
] as const;

const PLACES = [
  { value: "below", label: "Back below front" },
  { value: "beside", label: "Back beside front" },
] as const;

/** Dots per inch of the cards on the sheet. */
const DPI = 400;

/** Pixels across a card in the preview. */
const PREVIEW = 460;

type Input = {
  sides: readonly CardSide[];
  options: CardOptions;
  boxes: readonly Box[];
  gray: boolean;
  outline: boolean;
  name: string;
};

/** Cuts the cards out in full quality and writes the sheet. */
const makeSheet: Task<Input, OutputFile[]> = async (
  { sides, options, boxes, gray, outline, name },
  { signal },
) => {
  const { encodeCanvas } = await loadRaster();
  const pictures: Uint8Array[] = [];
  for (const side of sides) {
    // Lets the page show that work has begun.
    await new Promise((resolve) => setTimeout(resolve));
    signal.throwIfAborted();
    const card = cutCard(side, options.card, (options.card.width / 72) * DPI);
    if (!card) throw new Error("Put the corners on the card first.");
    pictures.push(await encodeCanvas(card, { quality: 0.88, gray }));
  }
  return runJob(
    "cards",
    { paper: options.paper, pictures, boxes, outline, name },
    { signal },
  );
};

/** Shows the sheet with the cards where they will be printed. */
const CardPreview = ({ sides, options, boxes, gray, outline }: Input) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { paper, card } = options;
  useEffect(() => {
    // Waits for a pause, because corners move with every step of the pointer.
    const timer = setTimeout(() => {
      const target = canvas.current;
      const pen = target?.getContext("2d");
      if (!target || !pen) return;
      const scale = 1100 / Math.max(paper.width, paper.height);
      target.width = Math.round(paper.width * scale);
      target.height = Math.round(paper.height * scale);
      pen.fillStyle = "#fff";
      pen.fillRect(0, 0, target.width, target.height);
      pen.imageSmoothingQuality = "high";
      const pictures = sides.map((side) =>
        cutCard(forPreview(side), card, PREVIEW),
      );
      boxes.forEach(({ x, y, width, height }, index) => {
        const picture = pictures[index % pictures.length];
        const place = [
          x * scale,
          target.height - (y + height) * scale,
          width * scale,
          height * scale,
        ] as const;
        if (picture) pen.drawImage(picture, ...place);
        pen.strokeStyle = "#999";
        if (outline) pen.strokeRect(...place);
      });
    }, 120);
    return () => clearTimeout(timer);
  }, [sides, paper, card, boxes, outline]);
  return (
    <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-4">
      <canvas
        ref={canvas}
        role="img"
        aria-label="Preview of the sheet"
        className="block max-h-120 max-w-full bg-white shadow-md ring-1 ring-black/10"
        style={{ filter: gray ? "grayscale(1)" : undefined }}
      />
    </div>
  );
};

/** ID card front and back: puts both sides of a card on one sheet at real size. */
const IdCardFrontAndBack = () => {
  const [front, setFront] = useState<CardSide>();
  const [back, setBack] = useState<CardSide>();
  const [cardName, setCardName] = useState<CardName | "own">("card");
  const [own, setOwn] = useState({ width: "85", height: "55" });
  const [paper, setPaper] = useState<"a4" | "letter">("a4");
  const [scale, setScale] = useState<(typeof SCALES)[number]["value"]>("100");
  const [place, setPlace] = useState<"below" | "beside">("below");
  const [copies, setCopies] = useState("1");
  const [gray, setGray] = useState(false);
  const [outline, setOutline] = useState(false);
  const [name, setName] = useState("id-card");

  const sides = useMemo(
    () => [front, back].filter((side) => side !== undefined),
    [front, back],
  );
  const options = useMemo((): CardOptions | undefined => {
    const typed = [own.width, own.height].map((text) => readMm(text, 400));
    const size =
      cardName === "own"
        ? { width: typed[0] ?? 0, height: typed[1] ?? 0 }
        : CARDS.find(({ value }) => value === cardName)!;
    if (size.width < 10 || size.height < 10) return undefined;
    const factor = Number(scale) / 100;
    return {
      paper: paperSize(paper),
      card: toPoints({
        width: size.width * factor,
        height: size.height * factor,
      }),
      sides: Math.max(1, sides.length),
      beside: place === "beside",
      copies: Number(copies),
      gap: 8 * MM,
      margin: 8 * MM,
    };
  }, [cardName, own, scale, paper, sides.length, place, copies]);
  const most = options ? mostCopies(options) : 0;
  const boxes = useMemo(() => (options ? placeCards(options) : []), [options]);
  const isReady = sides.length > 0 && boxes.length > 0;
  const input = useMemo(
    (): Input | null =>
      isReady && options
        ? {
            sides,
            options,
            boxes,
            gray,
            outline,
            name: pdfName(name, "id-card"),
          }
        : null,
    [isReady, sides, options, boxes, gray, outline, name],
  );
  const areCornersGood = sides.every(({ corners }) => isUsable(corners));

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <SideSlot title="Front" side={front} onChange={setFront} other={back} />
        <SideSlot title="Back" side={back} onChange={setBack} other={front} />
      </div>
      {sides.length ? (
        <p className="text-sm text-muted">
          Drag the four dots onto the corners of the card. It is straightened
          for you, even if the photo was taken at an angle.
        </p>
      ) : (
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFront(drawSampleSide(false));
              setBack(drawSampleSide(true));
            }}
          >
            <Sparkles aria-hidden="true" />
            Try it with a sample
          </Button>
        </div>
      )}
      {sides.length > 0 && (
        <>
          <OptionBar>
            <InlineSelect
              label="Card"
              value={cardName}
              options={CARD_OPTIONS}
              onChange={setCardName}
            />
            <InlineSelect
              label="Print at"
              value={scale}
              options={SCALES}
              onChange={setScale}
            />
            <InlineSelect
              label="Paper"
              value={paper}
              options={PAPERS}
              onChange={setPaper}
            />
            {sides.length > 1 && (
              <InlineSelect
                label="Layout"
                value={place}
                options={PLACES}
                onChange={setPlace}
              />
            )}
            {most > 1 && (
              <InlineSelect
                label="Copies"
                value={String(Math.min(Number(copies), most))}
                options={Array.from({ length: most }, (_, index) => ({
                  value: String(index + 1),
                  label: String(index + 1),
                }))}
                onChange={setCopies}
              />
            )}
          </OptionBar>
          {cardName === "own" && (
            <div className="flex flex-wrap gap-3">
              {(["width", "height"] as const).map((side) => (
                <NumberField
                  key={side}
                  label={side === "width" ? "Width" : "Height"}
                  suffix="mm"
                  value={own[side]}
                  onChange={(value) => setOwn({ ...own, [side]: value })}
                  className="w-28"
                />
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Checkbox
              label="Gray, like a photocopy"
              checked={gray}
              onChange={(event) => setGray(event.target.checked)}
            />
            <Checkbox
              label="Thin line around the card"
              checked={outline}
              onChange={(event) => setOutline(event.target.checked)}
            />
          </div>
          {input && <CardPreview {...input} />}
          <OptionBar>
            <FileNameField value={name} onChange={setName} />
          </OptionBar>
          <TaskBar
            task={makeSheet}
            input={areCornersGood ? input : null}
            label="Save PDF"
            busyLabel="Straightening the card"
            hint={
              !options
                ? "Type the size of the card."
                : !boxes.length
                  ? "The card is too large for this layout. Choose another layout or a smaller scale."
                  : `${sides.length === 1 ? "One side" : "Both sides"} on one sheet${boxes.length > sides.length ? `, ${pluralize(boxes.length / sides.length, "copy", "copies")}` : ""}.`
            }
          />
        </>
      )}
    </div>
  );
};

export default IdCardFrontAndBack;
