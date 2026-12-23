import type { IconShape } from "../_kit/icon-canvas";

export type Platform = "ios" | "android" | "web";

/** One picture to draw. */
export type IconFile = {
  path: string;
  size: number;
  shape: IconShape;
  /** Picture size compared to a normal icon. */
  zoom: number;
  /** Leaves out the background, for the upper layer on Android. */
  bare?: boolean;
  /** Written without a channel for transparency, as the App Store asks. */
  solid?: boolean;
};

/** Screen densities of Android, as pixels per dp. */
const DENSITIES = [
  ["mdpi", 1],
  ["hdpi", 1.5],
  ["xhdpi", 2],
  ["xxhdpi", 3],
  ["xxxhdpi", 4],
] as const;

// Adaptive icons are 108 dp wide, but phones show at most the inner 72 dp.
const LAYER = 108;
const VISIBLE = 72;

/** Radius that no phone cuts into, as a share of half the icon: 66 of 72 dp on Android, 80% for web apps. */
export const SAFE = { android: 66 / VISIBLE, web: 0.8 } as const;

/** Lists the pictures for the chosen platforms. */
export const iconFiles = (platforms: ReadonlySet<Platform>): IconFile[] => [
  ...(platforms.has("ios")
    ? [
        {
          path: "ios/AppIcon.appiconset/AppIcon.png",
          size: 1024,
          shape: "square" as const,
          zoom: 1,
          solid: true,
        },
      ]
    : []),
  ...(platforms.has("android")
    ? [
        ...DENSITIES.flatMap(([name, density]): IconFile[] => {
          const folder = `android/res/mipmap-${name}`;
          return [
            {
              path: `${folder}/ic_launcher_foreground.png`,
              size: LAYER * density,
              shape: "square",
              zoom: VISIBLE / LAYER,
              bare: true,
            },
            {
              path: `${folder}/ic_launcher.png`,
              size: 48 * density,
              shape: "rounded",
              zoom: 1,
            },
            {
              path: `${folder}/ic_launcher_round.png`,
              size: 48 * density,
              shape: "circle",
              zoom: 1,
            },
          ];
        }),
        {
          path: "android/play-store-512.png",
          size: 512,
          shape: "square" as const,
          zoom: 1,
        },
      ]
    : []),
  ...(platforms.has("web")
    ? [
        ...[192, 512].map((size): IconFile => ({
          path: `web/icon-${size}.png`,
          size,
          shape: "rounded",
          zoom: 1,
        })),
        {
          path: "web/icon-maskable-512.png",
          size: 512,
          shape: "square" as const,
          zoom: 1,
        },
        {
          path: "web/apple-touch-icon.png",
          size: 180,
          shape: "square" as const,
          zoom: 1,
          solid: true,
        },
      ]
    : []),
];

const ADAPTIVE = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;

/** Part of a web app manifest that lists the icons. */
export const MANIFEST_ICONS = JSON.stringify(
  {
    icons: [
      ...[192, 512].map((size) => ({
        src: `/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  },
  null,
  2,
);

/** Writes the small text files that go with the pictures. */
export const textFiles = (
  platforms: ReadonlySet<Platform>,
  background: string,
): { name: string; data: string }[] => [
  ...(platforms.has("ios")
    ? [
        {
          name: "ios/AppIcon.appiconset/Contents.json",
          data: `${JSON.stringify(
            {
              images: [
                {
                  filename: "AppIcon.png",
                  idiom: "universal",
                  platform: "ios",
                  size: "1024x1024",
                },
              ],
              info: { author: "xcode", version: 1 },
            },
            null,
            2,
          )}\n`,
        },
      ]
    : []),
  ...(platforms.has("android")
    ? [
        ...["ic_launcher", "ic_launcher_round"].map((name) => ({
          name: `android/res/mipmap-anydpi-v26/${name}.xml`,
          data: ADAPTIVE,
        })),
        {
          name: "android/res/values/ic_launcher_background.xml",
          data: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${background}</color>
</resources>
`,
        },
      ]
    : []),
  ...(platforms.has("web")
    ? [{ name: "web/manifest-icons.json", data: `${MANIFEST_ICONS}\n` }]
    : []),
];

/** Returns the largest picture size, in whole percent, that stays inside the safe circle. */
export const safePercent = (reach: number, safe: number): number =>
  reach ? Math.floor((safe / reach) * 100) : 100;
