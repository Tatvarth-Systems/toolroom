import { getAllTools, getCategoryOverview, getPlannedTools } from "@/catalog";
import { CategoryIndex } from "@/components/catalog/category-index";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { breadcrumbJsonLd, jsonLdGraph, pageMetadata } from "@/lib/seo";
import { describeToolCounts, pluralize } from "@/lib/utils";

const title = "Tool categories";

export const metadata = pageMetadata({
  title,
  description:
    "Browse free browser tools by category and group: text, developer, data, image, PDF and more. Every tool runs privately on your device.",
  path: "/categories",
});

/** Lists every category with its groups, including categories whose tools are still on the way. */
const CategoriesPage = () => {
  const categoryCount = getCategoryOverview().length;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
  ];

  return (
    <Container className="space-y-10 py-10 sm:py-14">
      <JsonLd data={jsonLdGraph([breadcrumbJsonLd(crumbs)])} />
      <div className="space-y-6">
        <Breadcrumbs crumbs={crumbs} />
        <PageHeader
          title={title}
          lead="Every tool belongs to a category and, within it, a group of tools that do related jobs. Pick a category for the overview, or jump straight to a group."
        >
          <p className="font-mono text-xs text-muted">
            {pluralize(categoryCount, "category", "categories")} ·{" "}
            {describeToolCounts(getAllTools().length, getPlannedTools().length)}
          </p>
        </PageHeader>
      </div>
      <CategoryIndex />
    </Container>
  );
};

export default CategoriesPage;
