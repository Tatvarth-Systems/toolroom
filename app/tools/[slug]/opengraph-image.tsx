import { getAllTools, getCategory, getTool } from "@/catalog";
import { ogSize, renderOgImage } from "@/lib/og";

export const alt = "Free tool on ToolRoom";
export const size = ogSize;
export const contentType = "image/png";

// One image per public tool, rendered at build time.
export const dynamicParams = false;

/** Lists every public tool so each gets its own share image at build time. */
export const generateStaticParams = () =>
  getAllTools().map((tool) => ({ slug: tool.slug }));

/** Share image for a tool page: category, tool name and tagline. */
const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const tool = getTool((await params).slug);
  return renderOgImage({
    eyebrow: tool && getCategory(tool.category)?.name,
    title: tool?.name ?? "ToolRoom",
    subtitle: tool?.tagline ?? "Free tools that run in your browser.",
  });
};

export default Image;
