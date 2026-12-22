import {
  getActiveAudiences,
  getAllGroups,
  getAllTools,
  getCategory,
  getCategoryOverview,
  getPlannedTools,
  getStartHereTools,
  getToolsByGroup,
} from "@/catalog";
import { shareImagePath } from "@/lib/seo";
import { listPreview } from "@/lib/utils";

/** The words on one share image, and the address it is served from. */
export type ShareImage = {
  path: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
};

/** Lists every share image the site needs; scripts/generate-share-images.mts draws them before a build. */
export const listShareImages = (): ShareImage[] => [
  {
    path: shareImagePath("/"),
    title: "Free tools that run in your browser.",
    subtitle:
      "Free to use, no sign-up and no uploads. Your data stays on your device.",
  },
  ...getAllTools().map((tool) => ({
    path: shareImagePath(`/tools/${tool.slug}`),
    eyebrow: getCategory(tool.category)?.name,
    title: tool.name,
    subtitle: tool.tagline,
  })),
  ...getCategoryOverview().map((category) => ({
    path: shareImagePath(`/categories/${category.slug}`),
    eyebrow: "Category",
    title: category.title,
    // Group names already contain "and", so a middot list reads better than a sentence.
    subtitle: category.groups.map((group) => group.name).join(" · "),
  })),
  ...getAllGroups().map(({ category, group }) => ({
    path: shareImagePath(`/categories/${category.slug}/${group.slug}`),
    eyebrow: category.name,
    title: group.title,
    subtitle: listPreview(
      [
        ...getToolsByGroup(category.slug, group.slug),
        ...getPlannedTools(category.slug, group.slug),
      ].map((tool) => tool.name),
    ),
  })),
  ...getActiveAudiences().map((audience) => ({
    path: shareImagePath(`/for/${audience.slug}`),
    eyebrow: "Tools by role",
    title: audience.title,
    subtitle: listPreview(
      getStartHereTools(audience.slug).map((tool) => tool.name),
    ),
  })),
];
