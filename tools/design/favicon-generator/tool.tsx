"use client";

import { useMemo, useState } from "react";
import { FolderArchive, Globe, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { createZip } from "@/tools/data/_table/zip";
import { usePastedImage } from "@/tools/security/_kit/use-pasted-image";

import { CodeOutput } from "../_kit/code-output";
import { CHECKERBOARD } from "../_kit/css";
import { FONT_STACKS, stackOf } from "../_kit/font-stacks";
import {
  drawIcon,
  drawLeaf,
  drawText,
  openLogo,
  pixelsOf,
  pngOf,
  type IconLook,
  type IconShape,
} from "../_kit/icon-canvas";
import { icoFile, solidPng } from "../_kit/icon-files";
import { IconPreview } from "../_kit/icon-preview";
import { PictureInput } from "../_kit/picture-input";
import { Slider } from "../_kit/slider";
import { usePicture } from "../_kit/use-picture";
import {
  HEAD_TAGS,
  ICO_SIZES,
  iconLetters,
  lastEmoji,
  webManifest,
} from "./logic";

const SOURCES = [
  { value: "letters", label: "Letters" },
  { value: "emoji", label: "Emoji" },
  { value: "picture", label: "Picture" },
] as const;

const SHAPES = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
] as const;

const WEIGHTS = [
  { value: "400", label: "Regular" },
  { value: "700", label: "Bold" },
] as const;

const EMOJI = ["🍋", "🚀", "🌱", "☕", "📚", "🎨", "🐝", "🏔️"];

type Source = (typeof SOURCES)[number]["value"];

/** Each kind of picture starts at a size that suits it. */
const START_SCALE: Record<Source, number> = {
  letters: 66,
  emoji: 80,
  picture: 76,
};

/** A browser tab with the icon, in a light or dark window. */
const TabPreview = ({
  url,
  title,
  dark,
}: {
  url: string;
  title: string;
  dark: boolean;
}) => (
  <div
    className={cn(
      "rounded-lg px-2 pt-2",
      dark ? "bg-[#1f2023] text-[#e8eaed]" : "bg-[#dfe3e8] text-[#1f2023]",
    )}
  >
    <div className="flex items-end gap-1 text-xs">
      <div
        className={cn(
          "flex w-44 min-w-0 items-center gap-2 rounded-t-lg px-3 py-2",
          dark ? "bg-[#3c3d41]" : "bg-white",
        )}
      >
        <IconPreview
          url={url}
          size={16}
          label={dark ? "Icon in a dark tab" : "Icon in a light tab"}
        />
        <span className="flex-1 truncate">{title}</span>
        <X className="size-3 shrink-0" aria-hidden="true" />
      </div>
      <div className="flex min-w-0 items-center gap-2 px-3 py-2 opacity-60">
        <Globe className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Another tab</span>
      </div>
    </div>
  </div>
);

/** Makes a favicon from letters, an emoji or a picture, with every file a site needs. */
const FaviconGenerator = () => {
  const hydrated = useHydrated();
  const picture = usePicture(openLogo, drawLeaf);
  const [source, setSource] = useState<Source>("letters");
  const [letters, setLetters] = useState("T");
  const [emoji, setEmoji] = useState(EMOJI[0]);
  const [font, setFont] = useState("system");
  const [weight, setWeight] = useState<"400" | "700">("700");
  const [color, setColor] = useState("#ffffff");
  const [background, setBackground] = useState("#0f766e");
  const [clear, setClear] = useState(false);
  const [shape, setShape] = useState<IconShape>("rounded");
  const [scale, setScale] = useState(START_SCALE.letters);
  const [site, setSite] = useState("My site");
  const [failed, setFailed] = useState(false);
  const photo = picture.photo?.canvas;

  /** Switches the kind of picture. */
  const pick = (next: Source) => {
    setSource(next);
    setScale(START_SCALE[next]);
  };
  usePastedImage(() => pick("picture"));

  const art = useMemo(() => {
    if (!hydrated) return undefined;
    if (source === "picture") return photo;
    const text = source === "emoji" ? emoji : iconLetters(letters) || "?";
    return drawText(text, {
      stack: stackOf(font),
      weight: source === "emoji" ? 400 : Number(weight),
      color,
    });
  }, [hydrated, source, photo, emoji, letters, font, weight, color]);

  const look = useMemo<IconLook | undefined>(
    () =>
      art && {
        art,
        scale: scale / 100,
        background: clear ? undefined : background,
        shape: clear ? "square" : shape,
      },
    [art, scale, clear, background, shape],
  );
  // Phones round the corners themselves and show see-through parts in black.
  const phoneLook = useMemo<IconLook | undefined>(
    () =>
      look && {
        ...look,
        background: look.background ?? "#ffffff",
        shape: "square",
      },
    [look],
  );
  const urls = useMemo(
    () =>
      look &&
      phoneLook && {
        // Twice the pixels, as on most current screens.
        tab: drawIcon(look, 32).toDataURL(),
        exact: ICO_SIZES.map((size) => ({
          size,
          url: drawIcon(look, size).toDataURL(),
        })),
        large: drawIcon(look, 256).toDataURL(),
        phone: drawIcon(phoneLook, 180).toDataURL(),
      },
    [look, phoneLook],
  );

  /** Draws all files and hands them over as one ZIP. */
  const save = async () => {
    if (!look || !phoneLook) return;
    try {
      /** Draws one PNG. */
      const png = (size: number) => pngOf(drawIcon(look, size));
      const parts = await Promise.all(
        ICO_SIZES.map(async (size) => ({ size, data: await png(size) })),
      );
      const zip = createZip([
        { name: "favicon.ico", data: icoFile(parts) },
        { name: "icon-192.png", data: await png(192) },
        { name: "icon-512.png", data: await png(512) },
        {
          name: "apple-touch-icon.png",
          data: await solidPng(pixelsOf(drawIcon(phoneLook, 180)), 180, 180),
        },
        {
          name: "site.webmanifest",
          data: webManifest(
            site.trim() || "My site",
            clear ? "#ffffff" : background,
          ),
        },
        { name: "head-tags.html", data: `${HEAD_TAGS}\n` },
      ]);
      downloadBlob(
        new Blob([zip as BlobPart], { type: "application/zip" }),
        "favicon.zip",
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Make it from"
        options={SOURCES}
        value={source}
        onChange={pick}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          {source === "letters" && (
            <>
              <TextField
                label="Letters"
                value={letters}
                onChange={setLetters}
                maxLength={12}
                spellCheck={false}
                hint="One or two are easiest to read. At most three are used."
              />
              <div className="grid grid-cols-2 items-end gap-4">
                <SelectField
                  label="Font"
                  options={FONT_STACKS}
                  value={font}
                  onChange={setFont}
                />
                <SegmentedControl
                  label="Weight"
                  options={WEIGHTS}
                  value={weight}
                  onChange={setWeight}
                />
              </div>
              <ColorField
                label="Color of the letters"
                value={color}
                onChange={setColor}
              />
            </>
          )}
          {source === "emoji" && (
            <>
              <TextField
                label="Emoji"
                value={emoji}
                onChange={(text) => setEmoji(lastEmoji(text) ?? emoji)}
                hint="Type or paste any emoji. It is drawn the way your device shows it."
              />
              <div className="flex flex-wrap gap-2">
                {EMOJI.map((sign) => (
                  <Button
                    key={sign}
                    variant="secondary"
                    size="sm"
                    aria-pressed={sign === emoji}
                    onClick={() => setEmoji(sign)}
                  >
                    {sign}
                  </Button>
                ))}
              </div>
            </>
          )}
          {source === "picture" && <PictureInput picture={picture} />}
          <Checkbox
            label="No background"
            checked={clear}
            onChange={(event) => setClear(event.target.checked)}
          />
          {!clear && (
            <>
              <ColorField
                label="Background"
                value={background}
                onChange={setBackground}
              />
              <SegmentedControl
                label="Shape"
                options={SHAPES}
                value={shape}
                onChange={setShape}
              />
            </>
          )}
          <Slider
            label="Size inside the icon"
            unit="%"
            min={20}
            max={160}
            value={scale}
            onChange={setScale}
          />
        </div>
        <div className="space-y-4">
          <div
            className="grid h-52 place-items-center rounded-card border border-border-strong"
            style={{ background: CHECKERBOARD }}
          >
            {urls && (
              <IconPreview url={urls.large} size={128} label="Your favicon" />
            )}
          </div>
          {urls && (
            <>
              <TabPreview
                url={urls.tab}
                title={site || "My site"}
                dark={false}
              />
              <TabPreview url={urls.tab} title={site || "My site"} dark />
              <div className="flex flex-wrap items-end gap-6">
                {urls.exact.map(({ size, url }) => (
                  <figure key={size} className="space-y-1.5 text-center">
                    <IconPreview
                      url={url}
                      size={size}
                      label={`Icon at ${size} pixels`}
                      className="mx-auto"
                    />
                    <figcaption className="text-xs text-muted">
                      {size}px
                    </figcaption>
                  </figure>
                ))}
                <figure className="space-y-1.5 text-center">
                  <IconPreview
                    url={urls.phone}
                    size={60}
                    radius="22.5%"
                    label="Icon on a phone"
                    className="mx-auto"
                  />
                  <figcaption className="text-xs text-muted">
                    Home screen
                  </figcaption>
                </figure>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <TextField
          label="Name of the site"
          value={site}
          onChange={setSite}
          maxLength={60}
          className="w-full sm:w-64"
        />
        <Button className="h-10" disabled={!look} onClick={() => void save()}>
          <FolderArchive aria-hidden="true" />
          Save all files as ZIP
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          The files couldn&apos;t be made in this browser.
        </p>
      )}
      <CodeOutput label="HTML for the head of your pages" code={HEAD_TAGS} />
    </div>
  );
};

export default FaviconGenerator;
