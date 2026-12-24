"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Download, Eraser, FileText, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { PresetRow } from "@/tools/design/_kit/preset-row";
import type { Dress } from "@/tools/image/_kit/dress";
import { DressedCanvas } from "@/tools/image/_kit/dressed-canvas";
import type { Made } from "@/tools/image/_kit/make";
import { FONT_NAMES } from "@/tools/image/_kit/mark-fields";
import type { TextMark } from "@/tools/image/_kit/marks";
import { runJob } from "@/tools/image/_kit/run-job";
import { savePictures, toBlob } from "@/tools/image/_kit/save-pictures";
import { isOpen, usePictures } from "@/tools/image/_kit/use-pictures";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";
import { runJob as runPdfJob } from "@/tools/pdf/_kit/run-job";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";
import { cssFont, type FontName } from "@/tools/pdf/_marks/fonts";
import { useFaces } from "@/tools/pdf/_marks/use-faces";

import type { ImageSize } from "../_kit/image-sizes";
import type { Measure } from "./blocks";
import type { Ground } from "./ground";
import { FIRST_GROUNDS, GroundFields, type Grounds } from "./ground-fields";
import { LogoFields, type Logo } from "./logo-fields";
import { useGround } from "./use-ground";

/** Colors and font that every picture of a deck shares. */
export type DeckStyle = {
  text: string;
  accent: string;
  font: FontName;
  align: "left" | "center";
};

export type DeckLook = {
  name: string;
  ground: Exclude<Ground, { kind: "photo" }>;
  style: DeckStyle;
};

/** What a page needs to know to place its texts. */
export type PageSetting = {
  index: number;
  count: number;
  size: ImageSize;
  style: DeckStyle;
  /** Name or handle that stands on every picture. */
  name: string;
  measure: Measure;
};

/** Most pictures at once. */
const MOST = 40;
/** Letters below this share of the width are hard to read on a phone. */
const TINY = 0.028;

const FORMATS = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
] as const;
const ALIGNS = [
  { value: "left", label: "Left" },
  { value: "center", label: "Centered" },
] as const;
const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#1c1917", label: "Black" },
  { value: "#fde047", label: "Yellow" },
] as const;

/** Fonts that a deck is written in. Small lines stay in plain letters, whatever is chosen. */
const facesOf = (font: FontName) => [
  { font, bold: true },
  { font, bold: false },
  { font: "sans", bold: true } as const,
  { font: "sans", bold: false } as const,
  { font: "serif", bold: true } as const,
];

let ruler: CanvasRenderingContext2D | null | undefined;

/** Measures a line on the page. */
const measure: Measure = (face, line) => {
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return line.length / 2;
  ruler.font = cssFont(face, 100);
  return ruler.measureText(line).width / 100;
};

/** Shows a look by its colors. */
const swatch = ({ ground }: DeckLook) => ({
  background:
    ground.kind === "color"
      ? ground.color
      : `linear-gradient(${ground.angle}deg, ${ground.from}, ${ground.to})`,
});

type State = { work: string; done?: string; error?: string };

type DeckProps<Item> = {
  label: string;
  hint: ReactNode;
  sample: string;
  /** What one picture is called, such as "slide". */
  unit: string;
  /** Reads what goes on each picture. */
  read: (text: string) => Item[];
  /** Places the texts of one picture. */
  place: (item: Item, setting: PageSetting) => TextMark[];
  sizes: readonly ImageSize[];
  looks: readonly DeckLook[];
  fileName: string;
  /** Offers one PDF with a page for each picture. */
  hasPdf?: boolean;
  nameLabel: string;
};

/** Everything of a deck; starts anew with another key. */
const Desk = <Item,>({
  label,
  hint,
  sample,
  unit,
  read,
  place,
  sizes,
  looks,
  fileName,
  hasPdf = false,
  nameLabel,
  onClear,
}: DeckProps<Item> & { onClear: () => void }) => {
  const [text, setText] = useState(sample);
  const [sizeId, setSizeId] = useState(sizes[0].id);
  const [style, setStyle] = useState(looks[0].style);
  const [name, setName] = useState("");
  const [logo, setLogo] = useState<Logo>();
  const [format, setFormat] = useState<"png" | "jpg">("jpg");
  const [grounds, setGrounds] = useState<Grounds>(() => ({
    ...FIRST_GROUNDS,
    kind: looks[0].ground.kind,
    [looks[0].ground.kind]: looks[0].ground,
  }));
  const [state, setState] = useState<State>();
  /** How many pictures are done, while they are being made. */
  const [progress, setProgress] = useState<number>();

  const photos = usePictures({ single: true, preview: 1200 });
  const photo = photos.entries.find(isOpen);
  // Until there is a photo, the color stays, so that light text can still be read.
  const ground =
    grounds[grounds.kind === "photo" && !photo ? "color" : grounds.kind];
  const shownPhoto = ground.kind === "photo" ? photo : undefined;
  const size = sizes.find(({ id }) => id === sizeId)!;
  const bitmap = useGround(size, ground, shownPhoto, 900);
  const hasFonts = useFaces(facesOf(style.font));

  const found = read(text);
  const items = found.slice(0, MOST);
  // Nothing can be measured before the page runs in the browser, which is when the background appears.
  const isReady = Boolean(bitmap);
  const itemsKey = JSON.stringify(items);
  const pages = useMemo(
    () =>
      isReady
        ? (JSON.parse(itemsKey) as Item[]).map((item, index, all) =>
            place(item, {
              index,
              count: all.length,
              size,
              style,
              name: name.trim(),
              measure,
            }),
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- texts are measured again once their font is there
    [isReady, itemsKey, size, style, name, place, hasFonts],
  );
  const watermark: Dress["watermark"] = logo && {
    place: logo.place,
    size: logo.size,
    angle: 0,
    space: 5,
    opacity: 100,
    content: { kind: "logo", data: logo.data },
  };
  const tiny = pages.flatMap((marks, index) =>
    marks.some((mark) => mark.size < size.width * TINY) ? [index + 1] : [],
  );

  const work = JSON.stringify([
    itemsKey,
    sizeId,
    style,
    name,
    logo,
    ground,
    photo?.id,
    format,
  ]);
  const [saved, setSaved] = useState(work);
  useLeaveWarning(work !== saved);
  const current = state?.work === work ? state : undefined;
  const isBusy = current && !current.done && !current.error;
  const plural = `${items.length} ${unit}${items.length === 1 ? "" : "s"}`;

  /** Draws every picture in its full size. */
  const draw = async (as: "png" | "jpg"): Promise<Made[]> => {
    const made: Made[] = [];
    for (const [index, marks] of pages.entries()) {
      setProgress(index);
      made.push(
        await runJob("design", {
          size: { width: size.width, height: size.height },
          ground,
          photo: shownPhoto && {
            file: shownPhoto.file,
            page: shownPhoto.page,
          },
          dress: { marks, watermark },
          recipe: { format: as, quality: as === "png" ? 100 : 93 },
        }),
      );
    }
    return made;
  };
  /** Runs one way of saving and says how it went. */
  const save = async (how: () => Promise<string>) => {
    setState({ work });
    try {
      setState({ work, done: await how() });
      setSaved(work);
    } catch (problem) {
      setState({ work, error: (problem as Error).message });
    } finally {
      setProgress(undefined);
    }
  };
  /** Saves each picture as a file. */
  const saveAll = async () => {
    const made = await draw(format);
    savePictures(
      made.map((one, index) => ({
        ...one,
        name:
          made.length === 1
            ? `${fileName}.${one.format}`
            : `${fileName}-${String(index + 1).padStart(2, "0")}.${one.format}`,
      })),
      `${fileName}s.zip`,
    );
    return made.length === 1
      ? `Saved ${size.width} × ${size.height} pixels.`
      : `Saved ${plural} in a ZIP.`;
  };
  /** Saves all pictures as the pages of one PDF. */
  const savePdf = async () => {
    // Plain colors stay small without loss. Photos and gradients would get heavy and slow.
    const made = await draw(ground.kind === "color" ? "png" : "jpg");
    const [file] = await runPdfJob("bind", {
      pictures: made.map((one, index) => ({
        file: toBlob(one),
        name: `${index + 1}`,
        width: one.width,
        height: one.height,
        turn: 0,
      })),
      layout: {
        paper: "picture",
        direction: "auto",
        fit: "whole",
        margin: 0,
        perPage: 1,
      },
      isSmall: false,
      names: [`${fileName}s.pdf`],
    });
    downloadBlob(new Blob([file.data], { type: "application/pdf" }), file.name);
    return `Saved a PDF with ${made.length} ${made.length === 1 ? "page" : "pages"}.`;
  };

  return (
    <div className="space-y-5">
      <TextField
        label={label}
        hint={hint}
        rows={10}
        value={text}
        onChange={setText}
      />
      <PresetRow
        presets={looks.map((value) => ({ name: value.name, value }))}
        look={swatch}
        onPick={(look) => {
          setStyle(look.style);
          setGrounds({
            ...grounds,
            kind: look.ground.kind,
            [look.ground.kind]: look.ground,
          });
        }}
      />
      <OptionBar>
        <InlineSelect
          label="For"
          value={sizeId}
          options={sizes.map(({ id, platform, use, width, height }) => ({
            value: id,
            label: `${platform}: ${use} (${width} × ${height})`,
          }))}
          onChange={setSizeId}
        />
        <InlineSelect
          label="Font"
          value={style.font}
          options={FONT_NAMES}
          onChange={(font) => setStyle({ ...style, font })}
        />
        <SegmentedControl
          label="Alignment"
          value={style.align}
          options={ALIGNS}
          onChange={(align) => setStyle({ ...style, align })}
        />
        <ColorChoice
          label="Text"
          value={style.text}
          colors={COLORS}
          onChange={(color) => setStyle({ ...style, text: color })}
        />
        <ColorChoice
          label="Accent"
          value={style.accent}
          colors={[]}
          onChange={(accent) => setStyle({ ...style, accent })}
        />
      </OptionBar>
      {bitmap && pages.length ? (
        <ul
          aria-label="Preview"
          className={cn(
            "grid max-h-[80vh] gap-3 overflow-y-auto rounded-lg border border-border bg-surface-muted p-3",
            pages.length === 1 ? "grid-cols-1" : "grid-cols-2 md:grid-cols-3",
          )}
        >
          {pages.map((marks, index) => (
            <li key={index} className="flex justify-center">
              <DressedCanvas
                picture={bitmap}
                size={size}
                outfit={{ dress: { marks, watermark } }}
                // The usual pattern would shine through at the edges.
                style={{ background: "none" }}
                label={`${unit} ${index + 1}: ${marks.map((mark) => mark.text).join(" ")}`}
                className={cn(
                  "h-auto max-w-full",
                  pages.length === 1 && "max-h-[60vh] w-auto",
                )}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p
          role="status"
          className="rounded-lg border border-border p-6 text-center text-sm text-muted"
        >
          {items.length ? "Preparing the preview…" : "Write something above."}
        </p>
      )}
      {found.length > MOST && (
        <StatusLine
          error={`Only the first ${MOST} of ${found.length} are used. Make the rest in a second round.`}
        />
      )}
      {tiny.length > 0 && (
        <p className="text-sm text-warning">
          Small letters on {unit} {tiny.join(", ")}. Shorten the text, or split
          it with an empty line.
        </p>
      )}
      <TextField
        label={nameLabel}
        value={name}
        maxLength={60}
        className="max-w-sm"
        onChange={setName}
      />
      <GroundFields grounds={grounds} onChange={setGrounds} photos={photos} />
      <LogoFields logo={logo} onChange={setLogo} firstPlace="top-right" />
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {hasPdf && (
            <Button
              size="lg"
              disabled={!pages.length || isBusy}
              onClick={() => void save(savePdf)}
            >
              {isBusy ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <FileText aria-hidden="true" />
              )}
              Save PDF
            </Button>
          )}
          <Button
            size="lg"
            variant={hasPdf ? "secondary" : "primary"}
            disabled={!pages.length || isBusy}
            onClick={() => void save(saveAll)}
          >
            {isBusy && !hasPdf ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Download aria-hidden="true" />
            )}
            {hasPdf ? "Save pictures" : "Download"}
          </Button>
          <InlineSelect
            label={hasPdf ? "Pictures as" : "Save as"}
            value={format}
            options={FORMATS}
            onChange={setFormat}
          />
          <span className="text-sm text-muted tabular-nums">
            {progress === undefined
              ? plural
              : `${progress} of ${items.length} done`}
          </span>
          <Button variant="ghost" className="ml-auto" onClick={onClear}>
            <Eraser aria-hidden="true" />
            Start over
          </Button>
        </div>
        <StatusLine error={current?.error} success={current?.done} />
      </div>
    </div>
  );
};

/** Turns a text into a row of pictures that share one look. */
export const Deck = <Item,>(props: DeckProps<Item>) => {
  const [round, setRound] = useState(0);
  return <Desk key={round} {...props} onClear={() => setRound(round + 1)} />;
};
