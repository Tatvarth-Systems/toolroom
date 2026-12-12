import { getCategory, getCategoryOverview } from "@/catalog";
import { ogSize, renderOgImage } from "@/lib/og";

export const alt = "Free tool category on ToolRoom";
export const size = ogSize;
export const contentType = "image/png";

// One image per category, rendered at build time.
export const dynamicParams = false;

/** Lists every category so each gets its own share image at build time. */
export const generateStaticParams = () =>
  getCategoryOverview().map((category) => ({ category: category.slug }));

/** Share image for a category page: its title and the groups it covers. */
const Image = async ({ params }: { params: Promise<{ category: string }> }) => {
  const category = getCategory((await params).category);
  return renderOgImage({
    eyebrow: "Category",
    title: category?.title ?? "ToolRoom",
    // Group names already contain "and", so a middot list reads better than a sentence.
    subtitle: category
      ? category.groups.map((group) => group.name).join(" · ")
      : "Free tools that run in your browser.",
  });
};

export default Image;
