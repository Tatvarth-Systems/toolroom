import type { Rect, Size } from "@/tools/image/_kit/size-plan";

import type { Basis } from "./platforms";

/** What a picture is for. */
export type SizeKind = "post" | "story" | "profile" | "cover" | "link";

export type ImageSize = Size & {
  id: string;
  platform: string;
  /** Where the picture appears, such as "Story or reel". */
  use: string;
  kind: SizeKind;
  basis: Basis;
  source?: string;
  /** Largest file in bytes, where the platform names one. */
  most?: number;
  /** The platform cuts it to a circle. */
  isRound?: boolean;
  /** Area that is seen everywhere, when some devices cut the rest off. */
  safe?: Rect;
  /** Something the size alone doesn't tell. */
  note?: string;
};

const MB = 1_000_000;
const INSTAGRAM_PHOTOS = "https://help.instagram.com/1631821640426723";
const FACEBOOK_PAGE = "https://www.facebook.com/help/125379114252045";
const X_PROFILE =
  "https://help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo";
const LINKEDIN_PAGE = "https://www.linkedin.com/help/linkedin/answer/a563309";
const YOUTUBE_THUMBNAIL = "https://support.google.com/youtube/answer/72431";
const PINTEREST =
  "https://help.pinterest.com/en/business/article/pinterest-product-specs";
const MASTODON = "https://docs.joinmastodon.org/user/profile/";

/** Writes a file limit the way the platforms do, such as 50 MB. */
export const limitText = (bytes: number): string => `${bytes / MB} MB`;

/** Picture sizes of each platform. Review them every January and July, together with the limits in `platforms.ts`. */
export const IMAGE_SIZES: readonly ImageSize[] = [
  {
    id: "instagram-portrait",
    platform: "Instagram",
    use: "Portrait post",
    kind: "post",
    width: 1080,
    height: 1350,
    basis: "official",
    source: INSTAGRAM_PHOTOS,
  },
  {
    id: "instagram-tall",
    platform: "Instagram",
    use: "Tall post",
    kind: "post",
    width: 1080,
    height: 1440,
    basis: "official",
    source: INSTAGRAM_PHOTOS,
    note: "The tallest photo that Instagram doesn't crop.",
  },
  {
    id: "instagram-square",
    platform: "Instagram",
    use: "Square post",
    kind: "post",
    width: 1080,
    height: 1080,
    basis: "official",
    source: INSTAGRAM_PHOTOS,
  },
  {
    id: "instagram-landscape",
    platform: "Instagram",
    use: "Landscape post",
    kind: "post",
    width: 1080,
    height: 566,
    basis: "official",
    source: INSTAGRAM_PHOTOS,
    note: "The widest photo that Instagram doesn't crop.",
  },
  {
    id: "instagram-story",
    platform: "Instagram",
    use: "Story or reel",
    kind: "story",
    width: 1080,
    height: 1920,
    basis: "reported",
  },
  {
    id: "instagram-reel-cover",
    platform: "Instagram",
    use: "Reel cover",
    kind: "cover",
    width: 420,
    height: 654,
    basis: "official",
    source: "https://help.instagram.com/1038071743007909",
  },
  {
    id: "instagram-profile",
    platform: "Instagram",
    use: "Profile photo",
    kind: "profile",
    width: 320,
    height: 320,
    basis: "reported",
    isRound: true,
  },
  {
    id: "facebook-post",
    platform: "Facebook",
    use: "Portrait post",
    kind: "post",
    width: 1080,
    height: 1350,
    basis: "reported",
  },
  {
    id: "facebook-story",
    platform: "Facebook",
    use: "Story or reel",
    kind: "story",
    width: 1080,
    height: 1920,
    basis: "reported",
  },
  {
    id: "facebook-link",
    platform: "Facebook",
    use: "Preview of a shared link",
    kind: "link",
    width: 1200,
    height: 630,
    most: 8 * MB,
    basis: "official",
    source: "https://developers.facebook.com/docs/sharing/webmasters/images/",
    note: "The usual size for og:image, which most other apps read as well.",
  },
  {
    id: "facebook-cover",
    platform: "Facebook",
    use: "Page cover",
    kind: "cover",
    width: 851,
    height: 315,
    basis: "official",
    source: FACEBOOK_PAGE,
    note: "Computers and phones cut it differently, and the profile picture covers part of the left.",
  },
  {
    id: "facebook-profile",
    platform: "Facebook",
    use: "Page profile picture",
    kind: "profile",
    width: 320,
    height: 320,
    basis: "official",
    source: FACEBOOK_PAGE,
    isRound: true,
  },
  {
    id: "x-post",
    platform: "X",
    use: "Landscape post",
    kind: "post",
    width: 1600,
    height: 900,
    basis: "reported",
  },
  {
    id: "x-header",
    platform: "X",
    use: "Header",
    kind: "cover",
    width: 1500,
    height: 500,
    basis: "official",
    source: X_PROFILE,
  },
  {
    id: "x-profile",
    platform: "X",
    use: "Profile photo",
    kind: "profile",
    width: 400,
    height: 400,
    most: 2 * MB,
    basis: "official",
    source: X_PROFILE,
    isRound: true,
  },
  {
    id: "linkedin-post",
    platform: "LinkedIn",
    use: "Portrait post",
    kind: "post",
    width: 1080,
    height: 1350,
    basis: "reported",
  },
  {
    id: "linkedin-link",
    platform: "LinkedIn",
    use: "Preview of a shared link",
    kind: "link",
    width: 1200,
    height: 627,
    most: 5 * MB,
    basis: "official",
    source: "https://www.linkedin.com/help/linkedin/answer/a521928",
  },
  {
    id: "linkedin-cover",
    platform: "LinkedIn",
    use: "Personal cover",
    kind: "cover",
    width: 1584,
    height: 396,
    most: 8 * MB,
    basis: "official",
    source: "https://www.linkedin.com/help/linkedin/answer/a568217",
    note: "Your photo covers part of the lower left.",
  },
  {
    id: "linkedin-page-cover",
    platform: "LinkedIn",
    use: "Company page cover",
    kind: "cover",
    width: 1512,
    height: 256,
    most: 3 * MB,
    basis: "official",
    source: LINKEDIN_PAGE,
  },
  {
    id: "linkedin-logo",
    platform: "LinkedIn",
    use: "Company page logo",
    kind: "profile",
    width: 400,
    height: 400,
    most: 3 * MB,
    basis: "official",
    source: LINKEDIN_PAGE,
  },
  {
    id: "youtube-thumbnail",
    platform: "YouTube",
    use: "Video thumbnail",
    kind: "cover",
    width: 3840,
    height: 2160,
    most: 50 * MB,
    basis: "official",
    source: YOUTUBE_THUMBNAIL,
    note: "At least 640 pixels wide. 1280 × 720 still works.",
  },
  {
    id: "youtube-shorts-thumbnail",
    platform: "YouTube",
    use: "Shorts thumbnail",
    kind: "cover",
    width: 2160,
    height: 3840,
    most: 50 * MB,
    basis: "official",
    source: YOUTUBE_THUMBNAIL,
    note: "At least 640 pixels high.",
  },
  {
    id: "youtube-banner",
    platform: "YouTube",
    use: "Channel banner",
    kind: "cover",
    width: 2560,
    height: 1440,
    most: 6 * MB,
    basis: "official",
    source: "https://support.google.com/youtube/answer/10456525",
    safe: { x: 508, y: 509, width: 1544, height: 422 },
    note: "Only TVs show all of it. Keep text in the middle 1544 × 422 pixels.",
  },
  {
    id: "tiktok-video",
    platform: "TikTok",
    use: "Video or photo post",
    kind: "story",
    width: 1080,
    height: 1920,
    basis: "reported",
  },
  {
    id: "pinterest-pin",
    platform: "Pinterest",
    use: "Pin",
    kind: "post",
    width: 1000,
    height: 1500,
    most: 20 * MB,
    basis: "official",
    source: PINTEREST,
  },
  {
    id: "threads-post",
    platform: "Threads",
    use: "Portrait post",
    kind: "post",
    width: 1080,
    height: 1350,
    most: 8 * MB,
    basis: "reported",
    note: "Threads takes nearly any shape. Only the file size is an official limit.",
  },
  {
    id: "whatsapp-status",
    platform: "WhatsApp",
    use: "Status",
    kind: "story",
    width: 1080,
    height: 1920,
    basis: "reported",
  },
  {
    id: "google-business",
    platform: "Google Business Profile",
    use: "Photo",
    kind: "post",
    width: 720,
    height: 720,
    most: 5 * MB,
    basis: "official",
    source: "https://support.google.com/business/answer/6103862",
    note: "At least 250 × 250 pixels and 10 KB.",
  },
  {
    id: "mastodon-header",
    platform: "Mastodon",
    use: "Header",
    kind: "cover",
    width: 1500,
    height: 500,
    most: 2 * MB,
    basis: "official",
    source: MASTODON,
  },
  {
    id: "mastodon-profile",
    platform: "Mastodon",
    use: "Profile picture",
    kind: "profile",
    width: 400,
    height: 400,
    most: 2 * MB,
    basis: "official",
    source: MASTODON,
  },
  {
    id: "bluesky-banner",
    platform: "Bluesky",
    use: "Banner",
    kind: "cover",
    width: 1500,
    height: 500,
    most: 1 * MB,
    note: "Only the file size is an official limit.",
    basis: "reported",
  },
];

/** All platforms, in the order of the list. */
export const SIZE_PLATFORMS: readonly string[] = [
  ...new Set(IMAGE_SIZES.map(({ platform }) => platform)),
];

/** Finds the largest number that divides both. */
const commonDivisor = (a: number, b: number): number =>
  b ? commonDivisor(b, a % b) : a;

/** Names the shape of a picture, such as 4:5, or 1.91:1 when whole numbers would say little. */
export const shapeText = ({ width, height }: Size): string => {
  const divisor = commonDivisor(width, height);
  const [across, down] = [width / divisor, height / divisor];
  if (Math.max(across, down) <= 20) return `${across}:${down}`;
  /** Rounds to two decimals without trailing zeros. */
  const round = (value: number) => String(Number(value.toFixed(2)));
  return width >= height
    ? `${round(width / height)}:1`
    : `1:${round(height / width)}`;
};

/** What happens to a picture that has to fill a size. */
export type Fitting = {
  /** Share that is cut off, from 0 to 1. */
  cut: number;
  /** Where it is cut off. */
  edges?: "left and right" | "top and bottom";
  /** How much the rest is enlarged; below 1 it is made smaller. */
  scale: number;
};

/** Works out what a picture loses when it fills a size. */
export const fitTo = (picture: Size, wanted: Size): Fitting => {
  const [own, target] = [
    picture.width / picture.height,
    wanted.width / wanted.height,
  ];
  const cut = 1 - Math.min(own, target) / Math.max(own, target);
  return {
    // Below one percent it is only the rounding of whole pixels.
    ...(cut < 0.01
      ? { cut: 0 }
      : {
          cut,
          edges: own > target ? ("left and right" as const) : "top and bottom",
        }),
    scale: Math.max(
      wanted.width / picture.width,
      wanted.height / picture.height,
    ),
  };
};

/** Finds sizes by their ids, in the order that is asked for. */
export const sizesOf = (...ids: readonly string[]): ImageSize[] =>
  ids.map((id) => IMAGE_SIZES.find((size) => size.id === id)!);
