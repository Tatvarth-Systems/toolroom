import { isNewTool, type ToolMeta } from "@/catalog";
import { Badge } from "@/components/ui/badge";

/** Renders the status badges for a tool (New, Beta, Draft), or nothing. */
export const ToolBadges = ({ tool }: { tool: ToolMeta }) => (
  <>
    {tool.status === "draft" && <Badge tone="warning">Draft</Badge>}
    {tool.status === "beta" && <Badge tone="neutral">Beta</Badge>}
    {tool.status !== "draft" && isNewTool(tool) && (
      <Badge tone="accent">New</Badge>
    )}
  </>
);
