import Link from "next/link";

import {
  getAllTools,
  getCategoryOverview,
  getGroupsWithCounts,
  getPlannedTools,
  getToolsByGroup,
} from "@/catalog";
import {
  ToolDirectory,
  type DirectoryEntry,
  type DirectorySection,
} from "@/components/catalog/tool-directory";
import { ToolRow } from "@/components/catalog/tool-row";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  jsonLdGraph,
  pageMetadata,
} from "@/lib/seo";

const title = "All free tools";
const description =
  "Browse every free ToolRoom tool in one place, grouped by category. Text, developer, data and more, all running privately in your browser.";

export const metadata = pageMetadata({ title, description, path: "/tools" });

/** Directory of every public tool, grouped by category and group, with instant filtering. */
const ToolsPage = () => {
  const tools = getAllTools();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "All tools", path: "/tools" },
  ];

  const sections: DirectorySection[] = getCategoryOverview()
    .filter((category) => category.toolCount > 0)
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      groups: getGroupsWithCounts(category.slug)
        .filter((group) => group.toolCount > 0)
        .map((group) => ({
          slug: group.slug,
          name: group.name,
          tools: getToolsByGroup(category.slug, group.slug).map(
            (tool) => tool.slug,
          ),
        })),
    }));
  const categoryNames = new Map(
    sections.map((section) => [section.slug, section.name]),
  );
  const entries: DirectoryEntry[] = tools.map((tool) => ({
    slug: tool.slug,
    name: tool.name,
    tagline: tool.tagline,
    category: tool.category,
    categoryName: categoryNames.get(tool.category) ?? tool.category,
    keywords: tool.keywords,
    addedAt: tool.addedAt,
  }));
  const rows = Object.fromEntries(
    tools.map((tool) => [tool.slug, <ToolRow key={tool.slug} tool={tool} />]),
  );
  const plannedCount = getPlannedTools().length;

  return (
    <Container className="space-y-10 py-10 sm:py-14">
      <JsonLd
        data={jsonLdGraph([
          collectionJsonLd({ name: title, description, path: "/tools", tools }),
          breadcrumbJsonLd(crumbs),
        ])}
      />
      <div className="space-y-6">
        <Breadcrumbs crumbs={crumbs} />
        <PageHeader
          title={title}
          lead="Every tool runs in your browser, so nothing you paste or open ever leaves your device. No account needed."
        >
          {plannedCount > 0 && (
            <p className="text-sm text-muted">
              {plannedCount} more tools are on the way.{" "}
              <Link
                href="/categories"
                className="font-medium text-foreground underline-offset-4 hover:text-accent hover:underline"
              >
                See what&apos;s coming in each category
              </Link>
              .
            </p>
          )}
        </PageHeader>
      </div>
      <ToolDirectory sections={sections} entries={entries} rows={rows} />
    </Container>
  );
};

export default ToolsPage;
