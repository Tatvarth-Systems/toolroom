import type { Rect, Size } from "@/tools/image/_kit/size-plan";

import type { ImageSize } from "../_kit/image-sizes";
import { SAFE_ZONES, type SafeZone } from "../_kit/safe-zones";
import { ZoneCanvas } from "../_kit/zone-canvas";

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
  if (size.safe) return "Only the framed part shows on every device.";
  return size.isRound ? "Only the circle will show." : undefined;
};

/** Places an area over a picture. */
const toStyle = (area: Rect, size: Size) => ({
  left: `${(area.x / size.width) * 100}%`,
  top: `${(area.y / size.height) * 100}%`,
  width: `${(area.width / size.width) * 100}%`,
  height: `${(area.height / size.height) * 100}%`,
});

/** Shows over a picture what will be cut off or covered. It isn't saved. */
export const Guides = ({ size }: { size: ImageSize }) => {
  const zone = zoneOf(size);
  if (zone) return <ZoneCanvas zone={zone} />;
  if (!size.safe && !size.isRound) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className={
          size.isRound
            ? "absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgb(0_0_0/0.45)]"
            : "absolute border-2 border-dashed border-white shadow-[0_0_0_9999px_rgb(0_0_0/0.35)]"
        }
        style={size.safe && toStyle(size.safe, size)}
      />
    </div>
  );
};
