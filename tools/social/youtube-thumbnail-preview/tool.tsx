"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, CircleX, X } from "lucide-react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { PictureDrop } from "@/tools/image/_kit/picture-drop";
import { centerCrop } from "@/tools/image/_kit/size-plan";
import {
  isOpen,
  usePictures,
  type OpenPicture,
} from "@/tools/image/_kit/use-pictures";

import { PartCanvas } from "../_kit/part-canvas";
import { checkThumbnail, titleOver, type Note } from "./logic";

/** Most thumbnails that are compared at once. */
const MOST = 3;

type Theme = "light" | "dark";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const satisfies readonly { value: Theme; label: string }[];

const ICONS = {
  good: CircleCheck,
  advice: CircleAlert,
  problem: CircleX,
} as const;
const TONES: Record<Note["level"], string> = {
  good: "text-success",
  advice: "text-warning",
  problem: "text-danger",
};

/** Places where a thumbnail appears, with its width there in CSS pixels. */
const PLACES = [
  {
    id: "phone",
    name: "Home on a phone",
    width: 390,
    isList: false,
  },
  {
    id: "computer",
    name: "Home on a computer",
    width: 340,
    isList: false,
  },
  {
    id: "list",
    name: "Beside another video",
    width: 168,
    isList: true,
  },
  {
    id: "small",
    name: "In a playlist",
    width: 100,
    isList: true,
  },
] as const;

type Words = { title: string; channel: string; length: string };

/** One thumbnail with its title, at the width it has in one place. */
const VideoCard = ({
  picture,
  words: { title, channel, length },
  place: { width, isList, name },
}: {
  picture: OpenPicture;
  words: Words;
  place: (typeof PLACES)[number];
}) => (
  <div
    className={cn("flex max-w-full gap-2.5", !isList && "flex-col")}
    style={{ width: isList ? width + 210 : width }}
  >
    <div
      className="relative max-w-full shrink-0 overflow-hidden rounded-lg bg-black"
      style={{ width, aspectRatio: "16 / 9" }}
    >
      <PartCanvas
        picture={picture}
        from={centerCrop(picture.look, 16 / 9)}
        // Twice the width, as on a sharp screen.
        size={{ width: width * 2, height: Math.round((width * 9) / 8) }}
        label={`${picture.file.name}: ${name}`}
        className="block size-full"
      />
      {length.trim() && (
        <span className="absolute right-1 bottom-1 rounded bg-black/80 px-1 text-xs leading-4 font-medium text-white">
          {length}
        </span>
      )}
    </div>
    <div className={cn("flex min-w-0 gap-2.5", !isList && "px-1")}>
      {!isList && (
        <span
          aria-hidden="true"
          className="mt-0.5 size-8 shrink-0 rounded-full bg-current opacity-20"
        />
      )}
      <div className="min-w-0">
        <p
          className={cn(
            "line-clamp-2 font-medium wrap-anywhere",
            isList ? "text-sm leading-5" : "text-base leading-[1.375rem]",
          )}
        >
          {title || "No title"}
        </p>
        <p className="mt-0.5 truncate text-xs opacity-70">{channel}</p>
      </div>
    </div>
  </div>
);

/** Shows a thumbnail and title at the sizes in which viewers meet them, up to three side by side. */
const YoutubeThumbnailPreview = () => {
  const pictures = usePictures({ preview: 1280 });
  const [title, setTitle] = useState("I cooked at a night market for a week");
  const [channel, setChannel] = useState("Your channel");
  const [length, setLength] = useState("12:34");
  const [theme, setTheme] = useState<Theme>("light");

  const entries = pictures.entries.slice(0, MOST);
  const open = entries.filter(isOpen);
  const over = titleOver(title);
  const words = { title, channel, length };

  if (!entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop your thumbnail, or up to three to compare"
      />
    );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem_7rem]">
        <TextField
          label="Title of the video"
          value={title}
          onChange={setTitle}
          error={over ? `${over} over the limit of 100 characters` : undefined}
          hint={`${title.length} of 100 characters`}
        />
        <TextField label="Channel" value={channel} onChange={setChannel} />
        <TextField label="Length" value={length} onChange={setLength} />
      </div>
      <ul className="space-y-3">
        {entries.map((entry, index) => (
          <li
            key={entry.id}
            className="flex items-start gap-3 rounded-lg border border-border bg-surface px-3 py-2.5"
          >
            <div className="min-w-0 flex-1 space-y-1 text-sm">
              <p className="truncate font-medium">
                {index + 1}. {entry.file.name}
              </p>
              {entry.error ? (
                <p role="alert" className="text-danger">
                  {entry.error}
                </p>
              ) : isOpen(entry) ? (
                checkThumbnail({
                  width: entry.look.width,
                  height: entry.look.height,
                  format: entry.look.format,
                  bytes: entry.file.size,
                }).map(({ level, text }) => {
                  const Icon = ICONS[level];
                  return (
                    <p key={text} className="flex items-start gap-2">
                      <Icon
                        className={cn("mt-0.5 size-4 shrink-0", TONES[level])}
                        aria-hidden="true"
                      />
                      {text}
                    </p>
                  );
                })
              ) : (
                <p role="status" className="text-muted">
                  Opening…
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label={`Take away ${entry.file.name}`}
              onClick={() => pictures.remove(entry.id)}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {pictures.entries.length > MOST && (
        <p className="text-sm text-warning">
          Only the first three are shown. Take one away to see the next.
        </p>
      )}
      {open.length > 0 && (
        <div className="space-y-3">
          <SegmentedControl
            label="Colors of the page"
            value={theme}
            options={THEMES}
            onChange={setTheme}
          />
          <div
            className={cn(
              "space-y-8 rounded-lg border border-border p-3 sm:p-5",
              theme === "dark"
                ? "bg-[#0f0f0f] text-[#f1f1f1]"
                : "bg-white text-[#0f0f0f]",
            )}
          >
            {PLACES.map((place) => (
              <section
                key={place.id}
                aria-label={place.name}
                // On a phone it would be cut to the width of the row above.
                className={cn(place.id === "computer" && "hidden sm:block")}
              >
                <h2 className="mb-2.5 font-sans text-xs font-medium tracking-normal opacity-70">
                  {place.name}, {place.id === "phone" ? "up to" : "about"}{" "}
                  {place.width} pixels wide
                </h2>
                <div className="flex flex-wrap gap-5">
                  {open.map((picture) => (
                    <VideoCard
                      key={picture.id}
                      picture={picture}
                      words={words}
                      place={place}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
      {pictures.entries.length < MOST && (
        <PictureDrop
          pictures={pictures}
          title="Add another version to compare"
          compact
        />
      )}
    </div>
  );
};

export default YoutubeThumbnailPreview;
