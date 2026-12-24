"use client";

import { useId, useState } from "react";
import { CircleAlert, CircleCheck, CircleX, ImageIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { useDataSource } from "@/tools/data/_table/data-input";
import { ProseInput } from "@/tools/text/_kit/prose-input";
import { TextOutput } from "@/tools/text/_kit/text-output";

import {
  checkTags,
  domainOf,
  NO_TAGS,
  readSource,
  writeTags,
  type Check,
  type PageTags,
} from "./logic";

type Mode = "fill" | "paste";

const MODES = [
  { value: "fill", label: "Fill in" },
  { value: "paste", label: "Paste page source" },
] as const satisfies readonly { value: Mode; label: string }[];

const TYPES = ["website", "article", "profile", "book"].map((value) => ({
  value,
  label: value,
}));

const EXAMPLE: PageTags = {
  title: "Masala chai the way my grandmother makes it",
  description: "Fresh ginger, crushed cardamom and ten patient minutes.",
  url: "https://example.com/recipes/masala-chai",
  image: "https://example.com/images/masala-chai.jpg",
  imageAlt: "A glass of masala chai on a wooden table",
  siteName: "Example Kitchen",
  type: "article",
  card: "summary_large_image",
};

const SAMPLE = `<head>
  <title>Masala chai | Example Kitchen</title>
  <meta name="description" content="Fresh ginger, cardamom and ten patient minutes.">
  <meta property="og:title" content="Masala chai the way my grandmother makes it">
  <meta property="og:image" content="/images/masala-chai.jpg">
</head>`;

type Picture = { src: string; width: number; height: number; size: number };

const ICONS = { missing: CircleX, advice: CircleAlert, good: CircleCheck };
const TONES: Record<Check["level"], string> = {
  missing: "text-danger",
  advice: "text-warning",
  good: "text-success",
};

/** Opens a picture from the visitor's device and measures it. */
const openPicture = async (file: File): Promise<Picture> => {
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("The file can't be read"));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = src;
  await image.decode();
  return {
    src,
    width: image.naturalWidth,
    height: image.naturalHeight,
    size: file.size,
  };
};

/** The picture of a preview, cut to its frame, or a grey area while there is none. */
const Frame = ({
  picture,
  className,
}: {
  picture?: Picture;
  className: string;
}) => (
  <div
    className={cn(
      "flex items-center justify-center bg-surface-muted bg-cover bg-center text-muted",
      className,
    )}
    style={picture && { backgroundImage: `url("${picture.src}")` }}
  >
    {!picture && <ImageIcon className="size-6" aria-hidden="true" />}
  </div>
);

/** Shows how a shared link looks, checks its tags and writes them. */
const OpenGraphPreview = () => {
  const inputId = useId();
  const source = useDataSource();
  const [mode, setMode] = useState<Mode>("fill");
  const [filled, setFilled] = useState(EXAMPLE);
  const [picture, setPicture] = useState<Picture>();
  const [pictureError, setPictureError] = useState(false);

  const isPaste = mode === "paste";
  const read = isPaste ? readSource(source.text) : undefined;
  // The form always has a kind of page and a picture size, even before they are chosen.
  const tags = read?.tags ?? {
    ...filled,
    type: filled.type || "website",
    card: filled.card || "summary_large_image",
  };
  const isAddress =
    isPaste && /^\s*(?:https?:\/\/|www\.)\S+\s*$/i.test(source.text);
  const isEmpty = Object.values(read?.tags ?? filled).every(
    (value) => !value.trim(),
  );
  const domain = domainOf(tags.url) || "Your website";
  const title = tags.title || "No title";

  /** Prepares the props of one box. */
  const field = (key: keyof PageTags) => ({
    value: filled[key],
    onChange: (value: string) => setFilled({ ...filled, [key]: value }),
  });

  /** Takes a picture for the preview. */
  const choose = async (file: File) => {
    try {
      setPicture(await openPicture(file));
      setPictureError(false);
    } catch {
      setPictureError(true);
    }
  };

  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Start from"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0 space-y-4">
          {isPaste ? (
            <>
              <ProseInput
                source={source}
                label="Source of the page"
                placeholder="Open your page, press Ctrl+U, copy everything and paste it here…"
                sample={SAMPLE}
                accept=".html,.htm,text/html"
              />
              {isAddress && (
                <p role="alert" className="text-sm text-warning">
                  This is only the address. Your browser doesn’t let this page
                  read other sites, so open the address, press Ctrl+U
                  (Cmd+Option+U on a Mac) and paste what you see.
                </p>
              )}
              {!isEmpty && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setFilled(tags);
                    setMode("fill");
                  }}
                >
                  Edit these tags
                </Button>
              )}
            </>
          ) : (
            <>
              <TextField label="Title" {...field("title")} />
              <TextField
                label="Description"
                rows={3}
                {...field("description")}
              />
              <TextField
                label="Address of the page"
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                {...field("url")}
              />
              <TextField
                label="Address of the picture"
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                {...field("image")}
              />
              <TextField
                label="What the picture shows"
                {...field("imageAlt")}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Name of the site" {...field("siteName")} />
                <SelectField
                  label="Kind of page"
                  options={TYPES}
                  value={filled.type || "website"}
                  onChange={field("type").onChange}
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFilled(NO_TAGS)}
              >
                Clear
              </Button>
            </>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <div className="space-y-1.5">
            <label
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
              )}
            >
              <ImageIcon aria-hidden="true" />
              {picture ? "Change the picture" : "Show my picture"}
              <input
                id={inputId}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const chosen = event.target.files?.[0];
                  if (chosen) void choose(chosen);
                  event.target.value = "";
                }}
              />
            </label>
            <p className="text-xs text-muted">
              Choose the file from your device. It isn’t loaded from the web.
            </p>
            {pictureError && (
              <p role="alert" className="text-sm text-danger">
                Your browser can’t show this picture. Try a JPG or PNG.
              </p>
            )}
          </div>
          <figure className="space-y-2">
            <figcaption className="text-xs text-muted">
              Large picture, as in most feeds
            </figcaption>
            <div className="max-w-md overflow-hidden rounded-lg border border-border">
              <Frame picture={picture} className="aspect-[1.91]" />
              <div className="space-y-0.5 border-t border-border bg-surface px-3 py-2.5">
                <p className="truncate text-xs text-muted">{domain}</p>
                <p className="line-clamp-2 leading-snug font-semibold wrap-anywhere">
                  {title}
                </p>
                <p className="line-clamp-1 text-sm text-muted">
                  {tags.description}
                </p>
              </div>
            </div>
          </figure>
          <figure className="space-y-2">
            <figcaption className="text-xs text-muted">
              Small picture, as in many chats
            </figcaption>
            <div className="flex max-w-md overflow-hidden rounded-lg border border-border bg-surface">
              <Frame picture={picture} className="size-24 shrink-0" />
              <div className="min-w-0 space-y-0.5 px-3 py-2.5">
                <p className="line-clamp-1 text-sm font-semibold wrap-anywhere">
                  {title}
                </p>
                <p className="line-clamp-2 text-xs text-muted">
                  {tags.description}
                </p>
                <p className="truncate text-xs text-muted">{domain}</p>
              </div>
            </div>
          </figure>
        </div>
      </div>

      {!isEmpty && (
        <>
          <section aria-label="Checks" className="space-y-2">
            <h2 className="font-sans text-sm font-medium tracking-normal">
              Checks
            </h2>
            <ul className="space-y-1.5 text-sm">
              {checkTags(tags, read?.borrowed ?? [], picture).map(
                ({ level, text }) => {
                  const Icon = ICONS[level];
                  return (
                    <li key={text} className="flex items-start gap-2">
                      <Icon
                        className={cn("mt-0.5 size-4 shrink-0", TONES[level])}
                        aria-hidden="true"
                      />
                      <span className="wrap-anywhere">{text}</span>
                    </li>
                  );
                },
              )}
            </ul>
          </section>
          <TextOutput
            label="Tags for the head of your page"
            value={writeTags(tags, picture)}
            placeholder="Fill in a title to see the tags"
            filename="share-tags.html"
            mono
          />
        </>
      )}
    </div>
  );
};

export default OpenGraphPreview;
