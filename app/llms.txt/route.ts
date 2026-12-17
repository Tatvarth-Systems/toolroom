import { getCategoryOverview, getToolsByCategory } from "@/catalog";
import { absoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

// Built once at deploy; without this the Worker would run it on every request.
export const dynamic = "force-static";

/** Returns llms.txt: a plain-text list of the live tools by category for AI assistants. */
export const GET = () => {
  const sections = getCategoryOverview()
    .filter((category) => category.toolCount > 0)
    .flatMap(({ slug, name }) => [
      `## ${name}`,
      "",
      ...getToolsByCategory(slug).map(
        (tool) =>
          `- [${tool.name}](${absoluteUrl(`/tools/${tool.slug}`)}): ${tool.description}`,
      ),
      "",
    ]);

  const body = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    `Built and maintained by ${siteConfig.legalName} (${siteConfig.companyUrl}). Every tool is free, with no account or sign-up.`,
    "",
    ...sections,
    "## More",
    "",
    `- [All tools](${absoluteUrl("/tools")})`,
    `- [Categories](${absoluteUrl("/categories")})`,
    `- [Tools by role](${absoluteUrl("/for")})`,
    `- [About](${absoluteUrl("/about")})`,
    `- [Contact](${absoluteUrl("/contact")})`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
