"use client";

import { wholeOf, type Size } from "@/tools/image/_kit/size-plan";

import { sizesOf } from "../_kit/image-sizes";
import { Maker } from "../_maker/maker";
import { PartView } from "../_maker/part-view";
import { SIZE_GUIDES } from "../_maker/size-guides";
import { TEMPLATES } from "./templates";

const SIZES = sizesOf("youtube-banner");
const [COMPUTER, TABLET, PHONE] = SIZE_GUIDES["youtube-banner"].parts.map(
  ({ area }) => area,
);

/** Shows the part of the banner that each device keeps. */
const DevicePreview = ({
  picture,
  size,
}: {
  picture: ImageBitmap;
  size: Size;
}) => (
  <section aria-label="Preview on devices" className="space-y-3">
    <p className="text-sm font-medium">What each device shows</p>
    <div className="flex flex-wrap items-end gap-5 rounded-lg border border-border p-4">
      {[
        { name: "Computer", part: COMPUTER, width: 640 },
        { name: "Tablet", part: TABLET, width: 420 },
        { name: "Phone", part: PHONE, width: 340 },
        { name: "TV", part: wholeOf(size), width: 280 },
      ].map(({ name, part, width }) => (
        <figure key={name} className="max-w-full space-y-1.5">
          <PartView
            picture={picture}
            size={size}
            part={part}
            width={width}
            label={`Banner on a ${name}`}
            className="rounded-md"
          />
          <figcaption className="text-xs text-muted">{name}</figcaption>
        </figure>
      ))}
    </div>
  </section>
);

/** YouTube Banner Maker: makes a channel banner whose words survive on every device. */
const YoutubeBannerMaker = () => (
  <Maker sizes={SIZES} templates={TEMPLATES} Preview={DevicePreview} />
);

export default YoutubeBannerMaker;
