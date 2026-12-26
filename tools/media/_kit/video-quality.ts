import type { QualityLevel } from "mediabunny";

export type VideoQuality = Extract<
  QualityLevel,
  "low" | "medium" | "high" | "very-high"
>;

/** How closely a new picture follows the original. */
export const VIDEO_QUALITIES: readonly {
  value: VideoQuality;
  label: string;
}[] = [
  { value: "very-high", label: "Very high, large file" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low, small file" },
];
