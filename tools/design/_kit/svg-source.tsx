"use client";

import {
  DataInput,
  useDataSource,
  type DataSource,
} from "@/tools/data/_table/data-input";

import { SAMPLE_SVG } from "./sample-svg";

/** Holds the SVG a tool works on. A sample stands in until the visitor brings their own. */
export const useSvgSource = () => {
  const source = useDataSource();
  const isSample = !source.text.trim();
  return {
    source,
    isSample,
    svg: isSample ? SAMPLE_SVG : source.text,
    /** Name for saved files, without an ending. */
    name:
      source.file?.name.replace(/\.[^.]+$/, "") ||
      (isSample ? "sample" : "picture"),
  };
};

/** Asks for an SVG as a file or as code. */
export const SvgInput = ({ source }: { source: DataSource }) => (
  <DataInput
    source={source}
    label="Your SVG"
    accept=".svg,image/svg+xml"
    placeholder="Paste SVG code or drop a file here. You see a sample until then."
    compact
  />
);
