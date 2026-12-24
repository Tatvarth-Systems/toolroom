"use client";

import { wholeOf, type Size } from "@/tools/image/_kit/size-plan";

import { sizesOf } from "../_kit/image-sizes";
import { Maker } from "../_maker/maker";
import { PartView } from "../_maker/part-view";
import { TEMPLATES } from "./templates";

const SIZES = sizesOf("youtube-thumbnail", "youtube-shorts-thumbnail");

/** Widths at which thumbnails appear, in CSS pixels. */
const PLACES = [
  { name: "On the home page", width: 320 },
  { name: "Beside a video", width: 168 },
  { name: "In a playlist", width: 100 },
] as const;

/** Shows the thumbnail as small as viewers see it. */
const SmallPreview = ({
  picture,
  size,
}: {
  picture: ImageBitmap;
  size: Size;
}) => {
  const isUpright = size.height > size.width;
  return (
    <section aria-label="Small preview" className="space-y-3">
      <p className="text-sm font-medium">Still clear when it is small?</p>
      <div className="flex flex-wrap items-end gap-5 rounded-lg border border-border p-4">
        {PLACES.map(({ name, width }) => (
          <figure key={name} className="max-w-full space-y-1.5">
            <span className="relative block w-fit max-w-full">
              <PartView
                picture={picture}
                size={size}
                part={wholeOf(size)}
                width={isUpright ? width / 2 : width}
                label={name}
                className="rounded-md"
              />
              {!isUpright && (
                <span
                  aria-hidden="true"
                  className="absolute right-1 bottom-1 rounded bg-black/80 px-1 text-xs leading-4 font-medium text-white"
                >
                  12:34
                </span>
              )}
            </span>
            <figcaption className="text-xs text-muted">{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

/** YouTube Thumbnail Maker: large words, a background and a cut-out person, checked at small sizes. */
const YoutubeThumbnailMaker = () => (
  <Maker sizes={SIZES} templates={TEMPLATES} Preview={SmallPreview} isCutOut />
);

export default YoutubeThumbnailMaker;
