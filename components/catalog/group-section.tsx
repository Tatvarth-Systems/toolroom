import {
  getPlannedTools,
  getToolsByGroup,
  type CategoryGroup,
} from "@/catalog";
import { SectionHeading } from "@/components/ui/section-heading";
import { describeToolCounts } from "@/lib/utils";

import { ComingSoonList } from "./coming-soon-list";
import { ToolGrid } from "./tool-grid";

/** One group on its category page: heading with a link to the group page, live tools, then planned ones. */
export const GroupSection = ({
  categorySlug,
  group,
}: {
  categorySlug: string;
  group: CategoryGroup;
}) => {
  const tools = getToolsByGroup(categorySlug, group.slug);
  const planned = getPlannedTools(categorySlug, group.slug);

  return (
    <section
      id={group.slug}
      aria-labelledby={`group-${group.slug}`}
      className="scroll-mt-20 space-y-4"
    >
      <SectionHeading
        id={`group-${group.slug}`}
        title={group.name}
        description={`${describeToolCounts(tools.length, planned.length)}. ${group.description}`}
        href={`/categories/${categorySlug}/${group.slug}`}
        linkLabel="View all"
      />
      {tools.length > 0 && <ToolGrid tools={tools} />}
      <ComingSoonList tools={planned} />
    </section>
  );
};
