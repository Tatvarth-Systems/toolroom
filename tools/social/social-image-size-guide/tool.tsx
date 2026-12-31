"use client";

import { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { cn } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { PictureDrop } from "@/tools/image/_kit/picture-drop";
import { Thumb } from "@/tools/image/_kit/picture-list";
import type { Size } from "@/tools/image/_kit/size-plan";
import { isOpen, usePictures } from "@/tools/image/_kit/use-pictures";

import {
  IMAGE_SIZES,
  limitText,
  shapeText,
  SIZE_PLATFORMS,
  type ImageSize,
  type SizeKind,
} from "../_kit/image-sizes";
import { PLATFORMS_CHECKED } from "../_kit/platforms";
import { judge } from "./logic";

const PLATFORM_OPTIONS = [
  { value: "", label: "All platforms" },
  ...SIZE_PLATFORMS.map((name) => ({ value: name, label: name })),
];

const KINDS: readonly { value: SizeKind | "all"; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "post", label: "Posts" },
  { value: "story", label: "Stories and upright video" },
  { value: "profile", label: "Profile pictures" },
  { value: "cover", label: "Covers and thumbnails" },
  { value: "link", label: "Link previews" },
];

const TONES = {
  good: "text-success",
  advice: "text-warning",
  problem: "text-danger",
} as const;

/** Draws the shape of a size as a small outline. */
const Outline = ({
  size: { width, height },
  isRound,
}: {
  size: Size;
  isRound?: boolean;
}) => (
  <span
    className="flex size-10 shrink-0 items-center justify-center"
    aria-hidden="true"
  >
    <span
      className={cn(
        "border-2 border-accent bg-accent-soft",
        isRound ? "rounded-full" : "rounded-[3px]",
      )}
      style={{
        aspectRatio: `${width} / ${height}`,
        [width >= height ? "width" : "height"]: "100%",
      }}
    />
  </span>
);

/** One size with its source, and what it does to the visitor's picture. */
const SizeRow = ({
  size,
  picture,
}: {
  size: ImageSize;
  picture?: Size & { bytes: number };
}) => {
  const verdict = picture && judge(picture, size);
  return (
    <li className="flex gap-3 px-3 py-3 sm:px-4">
      <Outline size={size} isRound={size.isRound} />
      <div className="grid min-w-0 flex-1 gap-x-4 gap-y-1 sm:grid-cols-[1fr_1fr]">
        <div>
          <p className="text-sm font-medium">{size.use}</p>
          <p className="text-xs text-muted">
            {shapeText(size)}
            {size.isRound && ", cut to a circle"}
            {size.most && `, up to ${limitText(size.most)}`}
            {" · "}
            {size.source ? (
              <ExternalLink
                href={size.source}
                className="underline underline-offset-2 hover:text-foreground"
              >
                official
              </ExternalLink>
            ) : (
              "commonly used"
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 sm:justify-end">
          <span className="text-sm font-medium tabular-nums">
            {size.width} × {size.height}
          </span>
          <CopyButton
            value={`${size.width} × ${size.height}`}
            variant="ghost"
          />
        </div>
        {size.note && (
          <p className="text-xs text-muted sm:col-span-2">{size.note}</p>
        )}
        {verdict && (
          <p
            className={cn(
              "text-sm font-medium sm:col-span-2",
              TONES[verdict.level],
            )}
          >
            {verdict.text}
          </p>
        )}
      </div>
    </li>
  );
};

/** Lists the picture sizes of each platform and compares them with a picture of the visitor. */
const SocialImageSizeGuide = () => {
  const pictures = usePictures({ single: true });
  const [platform, setPlatform] = useState("");
  const [kind, setKind] = useState<SizeKind | "all">("all");
  const [entry] = pictures.entries;
  const own = entry && isOpen(entry) ? entry : undefined;
  const picture = own && {
    width: own.look.width,
    height: own.look.height,
    bytes: own.file.size,
  };

  const shown = IMAGE_SIZES.filter(
    (size) =>
      (!platform || size.platform === platform) &&
      (kind === "all" || size.kind === kind),
  );
  const groups = SIZE_PLATFORMS.flatMap((name) => {
    const sizes = shown.filter((size) => size.platform === name);
    return sizes.length ? [{ name, sizes }] : [];
  });

  return (
    <div className="space-y-5">
      {own ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-3">
          <Thumb picture={own} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{own.file.name}</p>
            <p className="text-xs text-muted">
              {own.look.width} × {own.look.height} pixels, {shapeText(own.look)}
              , {formatBytes(own.file.size)}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={pictures.clear}>
            Take away
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <PictureDrop
            pictures={pictures}
            title="Drop your picture to compare it with every size"
            multiple={false}
            compact
          />
          {entry &&
            (entry.error ? (
              <p role="alert" className="text-sm text-danger">
                {entry.file.name}: {entry.error}
              </p>
            ) : (
              <p role="status" className="text-sm text-muted">
                Opening {entry.file.name}…
              </p>
            ))}
        </div>
      )}
      <OptionBar>
        <InlineSelect
          label="Platform"
          value={platform}
          options={PLATFORM_OPTIONS}
          onChange={setPlatform}
        />
        <InlineSelect
          label="Show"
          value={kind}
          options={KINDS}
          onChange={setKind}
        />
      </OptionBar>
      {groups.length ? (
        groups.map(({ name, sizes }) => (
          <section key={name} aria-label={name} className="space-y-2">
            <h2 className="font-sans text-sm font-semibold tracking-normal">
              {name}
            </h2>
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {sizes.map((size) => (
                <SizeRow key={size.id} size={size} picture={picture} />
              ))}
            </ul>
          </section>
        ))
      ) : (
        <p role="status" className="text-sm text-muted">
          {platform} has no such picture in this list. Choose Everything to see
          the others.
        </p>
      )}
      <p className="text-sm text-muted">
        Checked on {PLATFORMS_CHECKED}. All sizes are in pixels, width first. To
        make several from one photo, use the{" "}
        <Link
          href="/tools/social-image-resizer"
          className="underline underline-offset-4 hover:text-foreground"
        >
          Social Image Resizer
        </Link>
        .
      </p>
    </div>
  );
};

export default SocialImageSizeGuide;
