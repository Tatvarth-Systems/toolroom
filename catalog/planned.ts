import type { CategorySlug, GroupSlug } from "./categories";
import type { PlannedTool } from "./types";

/** Turns a tool name into the slug it will most likely ship under, e.g. "CSV to JSON" → "csv-to-json". */
export const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Lists planned tool names for one group of a category; the group is type-checked against the category. */
const plan = <C extends CategorySlug>(
  category: C,
  group: GroupSlug<C>,
  names: readonly string[],
): PlannedTool[] =>
  names.map((name) => ({ slug: slugify(name), name, category, group }));

/**
 * Tools on the roadmap, shown as "Coming soon" in their category and group.
 * They have no page of their own. When a live tool ships with the same slug,
 * the catalog drops the planned entry automatically, so this list can be
 * pruned at leisure.
 */
export const plannedTools: readonly PlannedTool[] = [
  ...plan("image", "resize-and-crop", ["Image Resizer", "Image Cropper"]),
  ...plan("image", "compress", ["Image Compressor"]),
  ...plan("image", "convert", ["PNG to JPG", "JPG to PNG", "WebP Converter"]),
  ...plan("image", "edit", ["Rotate Image", "Add Watermark to Image"]),

  ...plan("pdf", "organize", ["Merge PDF", "Split PDF", "Reorder PDF Pages"]),
  ...plan("pdf", "compress", ["Compress PDF"]),
  ...plan("pdf", "convert", ["Images to PDF", "PDF to Images"]),
  ...plan("pdf", "edit", ["Add Page Numbers to PDF"]),

  ...plan("design", "color", [
    "Color Converter",
    "Contrast Checker",
    "Palette Generator",
    "Image Color Extractor",
    "Color Blindness Simulator",
  ]),
  ...plan("design", "css", [
    "Gradient Generator",
    "Box Shadow Generator",
    "Border Radius Generator",
    "Clip Path Generator",
  ]),
  ...plan("design", "backgrounds", [
    "Mesh Gradient Generator",
    "CSS Pattern Generator",
    "SVG Wave Generator",
  ]),
  ...plan("design", "typography", [
    "PX to REM Converter",
    "Type Scale Generator",
    "Clamp Generator",
  ]),
  ...plan("design", "layout", [
    "CSS Grid Generator",
    "Flexbox Generator",
    "Aspect Ratio Calculator",
    "Print Size Calculator",
  ]),
  ...plan("design", "svg-and-icons", [
    "SVG Optimizer",
    "SVG to PNG",
    "Favicon Generator",
    "App Icon Generator",
  ]),

  ...plan("social", "writing", ["Social Post Character Counter"]),
  ...plan("social", "links", ["UTM Builder"]),
  ...plan("social", "previews", ["Social Image Size Guide"]),

  ...plan("media", "audio", ["Audio Trimmer", "Audio Converter"]),
  ...plan("media", "video", ["Video to GIF", "Video Frame Extractor"]),
];
