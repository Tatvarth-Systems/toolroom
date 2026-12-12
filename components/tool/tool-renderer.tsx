"use client";

import { toolComponents } from "@/catalog/generated/components";

/** Renders a tool's interactive UI by slug; each tool's code is a separate chunk. */
export const ToolRenderer = ({ slug }: { slug: string }) => {
  const Tool = toolComponents[slug];
  return Tool && <Tool />;
};
