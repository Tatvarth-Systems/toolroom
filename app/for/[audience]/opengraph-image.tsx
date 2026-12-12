import { getActiveAudiences, getAudience, getStartHereTools } from "@/catalog";
import { ogSize, renderOgImage } from "@/lib/og";
import { listPreview } from "@/lib/utils";

export const alt = "Free tools by role on ToolRoom";
export const size = ogSize;
export const contentType = "image/png";

// One image per role page, rendered at build time.
export const dynamicParams = false;

/** Lists every role that has a page so each gets its own share image. */
export const generateStaticParams = () =>
  getActiveAudiences().map((audience) => ({ audience: audience.slug }));

/** Share image for a role page: its title and the tools to start with. */
const Image = async ({ params }: { params: Promise<{ audience: string }> }) => {
  const audience = getAudience((await params).audience);
  const names = audience
    ? getStartHereTools(audience.slug).map((tool) => tool.name)
    : [];
  return renderOgImage({
    eyebrow: "Tools by role",
    title: audience?.title ?? "ToolRoom",
    subtitle:
      names.length > 0
        ? listPreview(names)
        : "Free tools that run in your browser.",
  });
};

export default Image;
