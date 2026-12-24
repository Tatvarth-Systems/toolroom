"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";

import { ALL_STYLES, type FancyGroup } from "../_kit/fancy-styles";
import { StylePage } from "../_kit/style-page";

const GROUPS = [
  { value: "all", label: "All" },
  { value: "letters", label: "Letters" },
  { value: "boxes", label: "Bubbles" },
  { value: "lines", label: "Lines" },
  { value: "playful", label: "Playful" },
] as const satisfies readonly { value: FancyGroup | "all"; label: string }[];

/** Shows one text in every style at once. */
const FancyTextGenerator = () => {
  const [group, setGroup] = useState<FancyGroup | "all">("all");
  return (
    <StylePage
      example="Fancy text"
      styles={
        group === "all" ? Object.values(ALL_STYLES).flat() : ALL_STYLES[group]
      }
      options={
        <SegmentedControl
          label="Show"
          options={GROUPS}
          value={group}
          onChange={setGroup}
          className="max-w-full overflow-x-auto"
        />
      }
    />
  );
};

export default FancyTextGenerator;
