/**
 * Draws the 1200×630 share image of every page into public/og/, before a build.
 *
 * They are plain files rather than opengraph-image.tsx routes because the
 * renderer behind those routes (about 600 KiB gzipped) would ship in the
 * Cloudflare Worker, which has a size limit, although it only runs at build time.
 *
 * Images whose words and design haven't changed since the last run are kept.
 * Output is gitignored. Usage: node scripts/generate-share-images.mts
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";

import type { ShareImage } from "../lib/share-images";

const root = fileURLToPath(new URL("..", import.meta.url));
const publicDir = join(root, "public");
const outDir = join(publicDir, "og");
/** Remembers what each image was drawn from. Kept out of public/, where it would be served. */
const cacheFile = join(root, "node_modules", ".cache", "share-images.json");

const colors = {
  background: "#0c0a09",
  foreground: "#fafaf9",
  muted: "#a8a29e",
  accent: "#fb923c",
  border: "#292524",
  glow: "#2a1709",
};

/** Lets Node load the site's own modules, which use the "@/" alias and leave out file extensions. */
const resolveSiteModules = () =>
  registerHooks({
    resolve: (specifier, context, next) => {
      const base = specifier.startsWith("@/")
        ? pathToFileURL(join(root, specifier.slice(2))).href
        : specifier.startsWith(".") && context.parentURL
          ? new URL(specifier, context.parentURL).href
          : undefined;
      const match =
        base &&
        [`${base}.ts`, `${base}/index.ts`].find((url) =>
          existsSync(fileURLToPath(url)),
        );
      return next(match || specifier, context);
    },
  });

/** Lays out one share image: mark and name, then the page's words, then the address. */
const layout = (
  { eyebrow, title, subtitle }: ShareImage,
  site: { name: string; host: string; mark: string },
) =>
  h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        color: colors.foreground,
        fontFamily: "Inter",
        backgroundColor: colors.background,
        backgroundImage: `radial-gradient(circle at 85% 0%, ${colors.glow} 0%, ${colors.background} 55%)`,
      },
    },
    h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 20 } },
      h("img", { src: site.mark, width: 64, height: 64 }),
      h(
        "div",
        {
          style: {
            display: "flex",
            fontWeight: 600,
            fontSize: 40,
            letterSpacing: "-0.02em",
          },
        },
        site.name,
      ),
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 20 } },
      eyebrow &&
        h(
          "div",
          { style: { display: "flex", fontSize: 30, color: colors.accent } },
          eyebrow,
        ),
      h(
        "div",
        {
          style: {
            display: "flex",
            fontWeight: 600,
            fontSize: title.length > 28 ? 72 : 88,
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
          },
        },
        title,
      ),
      h(
        "div",
        {
          style: {
            display: "flex",
            fontSize: 36,
            lineHeight: 1.35,
            color: colors.muted,
            maxWidth: 980,
          },
        },
        subtitle,
      ),
    ),
    h(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1px solid ${colors.border}`,
          paddingTop: 28,
          fontSize: 26,
          color: colors.muted,
        },
      },
      h("span", null, site.host),
      h(
        "span",
        { style: { display: "flex", alignItems: "center", gap: 12 } },
        h("span", {
          style: {
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: "#4ade80",
          },
        }),
        "Free · Runs in your browser",
      ),
    ),
  );

/** Reads what earlier images were drawn from; a missing or damaged file just means drawing them again. */
const readCache = (): Record<string, string> => {
  try {
    return JSON.parse(readFileSync(cacheFile, "utf8"));
  } catch {
    return {};
  }
};

/** Deletes images of pages that no longer exist. */
const removeStale = (wanted: ReadonlySet<string>) => {
  if (!existsSync(outDir)) return;
  for (const file of readdirSync(outDir, {
    recursive: true,
    withFileTypes: true,
  })) {
    const path = join(file.parentPath, file.name);
    if (file.isFile() && !wanted.has(path)) rmSync(path);
  }
};

/** Draws every missing or changed image. */
const main = async () => {
  resolveSiteModules();
  /** Imports one of the site's modules by its path from the repo root. */
  const load = (path: string) => import(pathToFileURL(join(root, path)).href);
  const [{ listShareImages }, { siteConfig }] = await Promise.all([
    load("lib/share-images.ts"),
    load("lib/site-config.ts"),
  ]);
  const images: ShareImage[] = listShareImages();

  const icon = readFileSync(join(root, "app", "icon.svg"));
  const semibold = readFileSync(join(root, "assets/fonts/Inter-SemiBold.woff"));
  const medium = readFileSync(join(root, "assets/fonts/Inter-Medium.woff"));
  const site = {
    name: siteConfig.name,
    host: new URL(siteConfig.url).host,
    mark: `data:image/svg+xml;base64,${icon.toString("base64")}`,
  };
  const design = createHash("sha256")
    .update(readFileSync(fileURLToPath(import.meta.url)))
    .update(JSON.stringify(site))
    .update(semibold)
    .update(medium)
    .digest("hex");

  const before = readCache();
  const after: Record<string, string> = {};
  let drawn = 0;
  for (const image of images) {
    const file = join(publicDir, image.path);
    const key = createHash("sha256")
      .update(design + JSON.stringify(image))
      .digest("hex");
    after[image.path] = key;
    if (before[image.path] === key && existsSync(file)) continue;
    const response = new ImageResponse(layout(image, site), {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
        { name: "Inter", data: medium, weight: 500, style: "normal" },
      ],
    });
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    drawn++;
  }
  removeStale(new Set(images.map(({ path }) => join(publicDir, path))));
  mkdirSync(dirname(cacheFile), { recursive: true });
  writeFileSync(cacheFile, JSON.stringify(after));
  console.log(
    `✓ Share images: ${images.length} in public/og, ${drawn} drawn, ${images.length - drawn} unchanged`,
  );
};

await main();
