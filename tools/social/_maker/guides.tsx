import { cn } from "@/lib/utils";
import type { Rect, Size } from "@/tools/image/_kit/size-plan";

import type { ImageSize } from "../_kit/image-sizes";
import { SAFE_ZONES, type SafeZone } from "../_kit/safe-zones";
import { ZoneCanvas } from "../_kit/zone-canvas";
import { SIZE_GUIDES } from "./size-guides";

const ZONE_IDS: Readonly<Record<string, string>> = {
  Instagram: "reels",
  Facebook: "reels",
  TikTok: "tiktok",
};

/** Finds what an app covers of an upright picture, where that is known. */
const zoneOf = ({ kind, platform }: ImageSize): SafeZone | undefined =>
  kind === "story"
    ? SAFE_ZONES.find(({ id }) => id === ZONE_IDS[platform])
    : undefined;

/** Says what the guides of a size show, or nothing when it has none. */
export const guideText = (size: ImageSize): string | undefined => {
  const zone = zoneOf(size);
  if (zone)
    return `Shaded parts get covered by ${size.platform === "TikTok" ? "TikTok" : "Reels"}, roughly.`;
  return (
    SIZE_GUIDES[size.id]?.text ??
    (size.isRound ? "Only the circle will show." : undefined)
  );
};

/** Places an area over a picture. */
const toStyle = (area: Rect, size: Size) => ({
  left: `${(area.x / size.width) * 100}%`,
  top: `${(area.y / size.height) * 100}%`,
  width: `${(area.width / size.width) * 100}%`,
  height: `${(area.height / size.height) * 100}%`,
});

const LOOKS = {
  frame: "items-start justify-start border-2 border-dashed border-white",
  plate: "items-center justify-center rounded-sm bg-black/60",
  circle: "items-center justify-center rounded-full bg-black/60",
} as const;

/** Shows over a picture what will be cut off or covered. It isn't saved. */
export const Guides = ({ size }: { size: ImageSize }) => {
  const zone = zoneOf(size);
  if (zone) return <ZoneCanvas zone={zone} />;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {size.isRound && (
        <div className="absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgb(0_0_0/0.45)]" />
      )}
      {SIZE_GUIDES[size.id]?.parts.map(({ area, look, label }) => (
        <div
          key={label}
          className={cn(
            "absolute flex overflow-hidden text-[0.625rem] leading-none font-medium text-white sm:text-xs sm:leading-none",
            LOOKS[look],
          )}
          style={toStyle(area, size)}
        >
          <span className={cn(look === "frame" && "bg-black/60 px-1 py-0.5")}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
};
