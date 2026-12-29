import { isNewTool, type ToolMeta } from "@/catalog";
import type { ToolCountry } from "@/catalog/types";
import { Badge } from "@/components/ui/badge";

/** Short country names for badges. */
const COUNTRY_NAMES: Readonly<Record<ToolCountry, string>> = {
  AE: "UAE",
  AU: "Australia",
  CA: "Canada",
  DE: "Germany",
  GB: "UK",
  US: "US",
};

/** Renders a tool's badges: its country when made for one, and its status (New, Beta, Draft). */
export const ToolBadges = ({ tool }: { tool: ToolMeta }) => (
  <>
    {tool.country && (
      <Badge tone="neutral">{COUNTRY_NAMES[tool.country]}</Badge>
    )}
    {tool.status === "draft" && <Badge tone="warning">Draft</Badge>}
    {tool.status === "beta" && <Badge tone="neutral">Beta</Badge>}
    {tool.status !== "draft" && isNewTool(tool) && (
      <Badge tone="accent">New</Badge>
    )}
  </>
);
