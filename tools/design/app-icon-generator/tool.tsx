"use client";

import { useMemo, useState } from "react";
import { FolderArchive } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { downloadBlob } from "@/lib/download";
import { createZip } from "@/tools/data/_table/zip";

import { CodeOutput } from "../_kit/code-output";
import {
  drawIcon,
  drawLeaf,
  openLogo,
  pixelsOf,
  pngOf,
  reachOfCanvas,
  type IconLook,
} from "../_kit/icon-canvas";
import { solidPng } from "../_kit/icon-files";
import { IconPreview } from "../_kit/icon-preview";
import { PictureInput } from "../_kit/picture-input";
import { Slider } from "../_kit/slider";
import { usePicture } from "../_kit/use-picture";
import {
  iconFiles,
  MANIFEST_ICONS,
  SAFE,
  safePercent,
  textFiles,
  type Platform,
} from "./logic";

const PLATFORMS: readonly { value: Platform; label: string }[] = [
  { value: "ios", label: "iPhone and iPad" },
  { value: "android", label: "Android" },
  { value: "web", label: "Web app" },
];

/** How devices cut the same square picture. */
const MASKS = [
  { name: "iPhone", radius: "22.5%", platform: "ios" },
  { name: "Android, circle", radius: "50%", platform: "android" },
  { name: "Android, rounded", radius: "30%", platform: "android" },
  { name: "Android, drop", radius: "50% 50% 12% 50%", platform: "android" },
  { name: "Web app, circle", radius: "50%", platform: "web" },
] as const;

/** Makes app icons for phones and web apps from one logo. */
const AppIconGenerator = () => {
  const picture = usePicture(openLogo, drawLeaf);
  const [scale, setScale] = useState(56);
  const [background, setBackground] = useState("#0f766e");
  const [platforms, setPlatforms] = useState<ReadonlySet<Platform>>(
    new Set(PLATFORMS.map(({ value }) => value)),
  );
  const [guides, setGuides] = useState(true);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const art = picture.photo?.canvas;

  const look = useMemo<IconLook | undefined>(
    () => art && { art, scale: scale / 100, background, shape: "square" },
    [art, scale, background],
  );
  const url = useMemo(() => look && drawIcon(look, 512).toDataURL(), [look]);
  const reach = useMemo(() => (art ? reachOfCanvas(art) : 0), [art]);
  // Web apps have the smaller safe circle, so it decides when both are wanted.
  const safe = platforms.has("web")
    ? SAFE.web
    : platforms.has("android")
      ? SAFE.android
      : undefined;
  const largest = safe && safePercent(reach, safe);
  const files = iconFiles(platforms);

  /** Adds or removes a platform. */
  const toggle = (platform: Platform) => {
    const next = new Set(platforms);
    if (!next.delete(platform)) next.add(platform);
    setPlatforms(next);
  };

  /** Draws all pictures and hands them over as one ZIP. */
  const save = async () => {
    if (!look) return;
    setState("busy");
    try {
      const pictures = await Promise.all(
        files.map(async ({ path, size, shape, zoom, bare, solid }) => {
          const canvas = drawIcon(
            {
              ...look,
              shape,
              scale: look.scale * zoom,
              background: bare ? undefined : background,
            },
            size,
          );
          return {
            name: path,
            data: solid
              ? await solidPng(pixelsOf(canvas), size, size)
              : await pngOf(canvas),
          };
        }),
      );
      const zip = createZip([...pictures, ...textFiles(platforms, background)]);
      downloadBlob(
        new Blob([zip as BlobPart], { type: "application/zip" }),
        "app-icons.zip",
      );
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <PictureInput picture={picture} />
          <ColorField
            label="Background"
            value={background}
            onChange={setBackground}
          />
          <div className="space-y-2">
            <Slider
              label="Size of the logo"
              unit="%"
              min={20}
              max={200}
              value={scale}
              onChange={setScale}
            />
            <p className="text-xs text-muted">
              At 100%, the longer side touches the edges. Go higher to fill the
              icon with a photo.
            </p>
          </div>
          <Checkbox
            label="Show the safe circle"
            checked={guides}
            onChange={(event) => setGuides(event.target.checked)}
          />
        </div>
        <div className="grid min-h-72 place-items-center rounded-card border border-border-strong bg-surface-muted p-5">
          {url && (
            <div className="relative">
              <IconPreview url={url} size={224} label="Your app icon" />
              {guides && safe && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border-2 border-dashed border-white mix-blend-difference"
                  style={{ width: 224 * safe, height: 224 * safe }}
                />
              )}
            </div>
          )}
        </div>
      </div>
      {url && (
        <div className="flex flex-wrap gap-x-6 gap-y-4 rounded-card border border-border-strong bg-linear-to-br from-sky-200 to-violet-200 p-5">
          {MASKS.filter(({ platform }) => platforms.has(platform)).map(
            ({ name, radius }) => (
              <figure key={name} className="w-20 space-y-1.5 text-center">
                <IconPreview
                  url={url}
                  size={64}
                  radius={radius}
                  label={name}
                  className="mx-auto"
                />
                <figcaption className="text-xs text-zinc-900">
                  {name}
                </figcaption>
              </figure>
            ),
          )}
        </div>
      )}
      <p role="status" className="text-sm text-muted">
        {largest !== undefined &&
          art &&
          (scale <= largest
            ? "The whole logo stays inside the safe circle."
            : `Parts of the picture reach beyond the safe circle, and some devices will cut them off. That is fine for a photo. A logo is safe up to ${largest}%.`)}
      </p>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Make icons for</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {PLATFORMS.map(({ value, label }) => (
            <Checkbox
              key={value}
              label={label}
              checked={platforms.has(value)}
              onChange={() => toggle(value)}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={!look || !files.length || state === "busy"}
          onClick={() => void save()}
        >
          <FolderArchive aria-hidden="true" />
          {state === "busy" ? "Drawing…" : "Save icons as ZIP"}
        </Button>
        <p className="text-sm text-muted">
          {files.length
            ? `${files.length} ${files.length === 1 ? "picture" : "pictures"} and the files that go with them.`
            : "Choose at least one platform."}
        </p>
      </div>
      {state === "failed" && (
        <p role="alert" className="text-sm text-danger">
          The icons couldn&apos;t be made in this browser.
        </p>
      )}
      {platforms.has("web") && (
        <CodeOutput
          label="Icons for your web app manifest"
          code={MANIFEST_ICONS}
        />
      )}
    </div>
  );
};

export default AppIconGenerator;
