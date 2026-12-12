import {
  getAllGroups,
  getCategory,
  getGroup,
  getPlannedTools,
  getToolsByGroup,
} from "@/catalog";
import { ogSize, renderOgImage } from "@/lib/og";
import { listPreview } from "@/lib/utils";

export const alt = "Free tools on ToolRoom";
export const size = ogSize;
export const contentType = "image/png";

// One image per group, rendered at build time.
export const dynamicParams = false;

/** Lists every category and group pair so each group gets its own share image. */
export const generateStaticParams = () =>
  getAllGroups().map(({ category, group }) => ({
    category: category.slug,
    group: group.slug,
  }));

/** Share image for a group page: its category, title and the tools in it. */
const Image = async ({
  params,
}: {
  params: Promise<{ category: string; group: string }>;
}) => {
  const { category: categorySlug, group: groupSlug } = await params;
  const category = getCategory(categorySlug);
  const group = getGroup(categorySlug, groupSlug);
  const names = group
    ? [
        ...getToolsByGroup(categorySlug, group.slug),
        ...getPlannedTools(categorySlug, group.slug),
      ].map((tool) => tool.name)
    : [];
  return renderOgImage({
    eyebrow: category?.name,
    title: group?.title ?? "ToolRoom",
    subtitle:
      names.length > 0
        ? listPreview(names)
        : "Free tools that run in your browser.",
  });
};

export default Image;
