import { contentLoaders } from "./generated/content";
import { getTool } from "./index";
import type { ToolContent } from "./types";

// Kept out of catalog/index.ts on purpose: client components import that file, and a reference
// to the content loaders there puts every tool's long-form copy into the server-rendering bundle.

/** Loads a public tool's long-form copy, or undefined when the tool doesn't exist. */
export const getToolContent = async (
  slug: string,
): Promise<ToolContent | undefined> => {
  const load = getTool(slug) && contentLoaders[slug];
  return load ? (await load()).content : undefined;
};
