"use client";

import { cn } from "@/lib/utils";
import { wholeOf } from "@/tools/image/_kit/size-plan";

import { sizesOf, type ImageSize } from "../_kit/image-sizes";
import { Maker } from "../_maker/maker";
import { PartView } from "../_maker/part-view";
import { TEMPLATES } from "./templates";

const SIZES = sizesOf("linkedin-cover", "linkedin-page-cover");

/** Shows the cover on top of a profile, with the photo or logo over it. */
const ProfilePreview = ({
  picture,
  size,
}: {
  picture: ImageBitmap;
  size: ImageSize;
}) => {
  const isPerson = size.id === "linkedin-cover";
  return (
    <section aria-label="Preview on a profile" className="space-y-3">
      <p className="text-sm font-medium">On a phone, roughly</p>
      <div className="w-90 max-w-full overflow-hidden rounded-lg border border-border bg-surface pb-4">
        <PartView
          picture={picture}
          size={size}
          part={wholeOf(size)}
          width={360}
          label="Your cover on a profile"
          className="block"
        />
        <div
          aria-hidden="true"
          className={cn(
            "relative ml-4 flex items-center justify-center border-4 border-surface bg-surface-muted text-xs text-muted",
            isPerson ? "-mt-14 size-26 rounded-full" : "-mt-8 size-18 rounded",
          )}
        >
          {isPerson ? "Photo" : "Logo"}
        </div>
        <div aria-hidden="true" className="space-y-2 px-4 pt-3">
          <span className="block h-3.5 w-2/5 rounded bg-border-strong" />
          <span className="block h-2.5 w-4/5 rounded bg-border" />
        </div>
      </div>
    </section>
  );
};

/** LinkedIn Banner Maker: makes covers for people and companies that keep clear of the photo. */
const LinkedinBannerMaker = () => (
  <Maker sizes={SIZES} templates={TEMPLATES} Preview={ProfilePreview} />
);

export default LinkedinBannerMaker;
