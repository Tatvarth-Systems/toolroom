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
  ...plan("text", "counters", ["Character Counter", "Line Counter"]),
  ...plan("text", "case-and-cleanup", [
    "Case Converter",
    "Remove Extra Spaces",
    "Remove Line Breaks",
  ]),
  ...plan("text", "compare-and-sort", [
    "Text Diff",
    "Sort Lines",
    "Remove Duplicate Lines",
  ]),
  ...plan("text", "generators", ["Lorem Ipsum Generator", "Slug Generator"]),

  ...plan("developer", "formatters", [
    "XML Formatter",
    "SQL Formatter",
    "HTML Formatter",
    "CSS Minifier",
  ]),
  ...plan("developer", "encoders", [
    "Base64 Encoder",
    "URL Encoder",
    "JWT Decoder",
    "HTML Entity Encoder",
  ]),
  ...plan("developer", "generators", [
    "UUID Generator",
    "Random String Generator",
    "JSON to TypeScript",
  ]),
  ...plan("developer", "testers", ["Regex Tester", "Cron Expression Parser"]),
  ...plan("developer", "web", ["URL Parser", "User Agent Parser"]),

  ...plan("data", "converters", [
    "Excel to CSV",
    "CSV to Excel",
    "CSV to SQL",
    "CSV to Markdown Table",
    "CSV to HTML Table",
    "HTML Table to CSV",
    "VCF to CSV",
    "CSV to VCF",
  ]),
  ...plan("data", "cleanup", [
    "Remove Duplicate Rows",
    "CSV Cleaner",
    "CSV Column Splitter",
    "CSV Column Editor",
    "CSV Transpose",
    "CSV Merger",
    "CSV Splitter",
    "CSV Encoding Fixer",
    "CSV Validator",
  ]),
  ...plan("data", "json", [
    "JSON Tree Viewer",
    "JSON Diff",
    "JSON Flatten",
    "JSONPath Tester",
    "JSON Schema Generator",
  ]),
  ...plan("data", "analysis", [
    "CSV Profiler",
    "CSV Pivot Table",
    "CSV Join",
    "CSV Compare",
    "CSV Chart Maker",
  ]),
  ...plan("data", "generators", ["Mock Data Generator"]),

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
  ]),
  ...plan("design", "css", ["Gradient Generator", "Box Shadow Generator"]),
  ...plan("design", "typography", [
    "PX to REM Converter",
    "Type Scale Generator",
  ]),

  ...plan("calculators", "math", [
    "Percentage Calculator",
    "Fraction Calculator",
  ]),
  ...plan("calculators", "finance", [
    "EMI Calculator",
    "Compound Interest Calculator",
    "SIP Calculator",
  ]),
  ...plan("calculators", "health", ["BMI Calculator", "Calorie Calculator"]),
  ...plan("calculators", "everyday", ["Age Calculator", "Discount Calculator"]),

  ...plan("converters", "everyday", [
    "Length Converter",
    "Weight Converter",
    "Temperature Converter",
  ]),
  ...plan("converters", "science", ["Pressure Converter", "Energy Converter"]),
  ...plan("converters", "digital", [
    "Data Size Converter",
    "Number Base Converter",
  ]),

  ...plan("time", "dates", [
    "Date Difference Calculator",
    "Working Days Calculator",
  ]),
  ...plan("time", "time-zones", ["Time Zone Converter"]),
  ...plan("time", "timestamps", ["Unix Timestamp Converter"]),
  ...plan("time", "timers", ["Countdown Timer", "Pomodoro Timer"]),

  ...plan("security", "passwords", [
    "Password Generator",
    "Password Strength Checker",
  ]),
  ...plan("security", "hashing", ["Hash Generator", "File Checksum"]),
  ...plan("security", "encryption", [
    "Text Encryption",
    "Image Metadata Remover",
  ]),

  ...plan("social", "writing", ["Social Post Character Counter"]),
  ...plan("social", "links", ["UTM Builder", "QR Code Generator"]),
  ...plan("social", "previews", ["Social Image Size Guide"]),

  ...plan("media", "audio", ["Audio Trimmer", "Audio Converter"]),
  ...plan("media", "video", ["Video to GIF", "Video Frame Extractor"]),
];
