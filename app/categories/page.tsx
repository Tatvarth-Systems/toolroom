import { getActiveCategories } from "@/catalog";
import { CategoryCard } from "@/components/catalog/category-card";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/seo";

const title = "Tool categories";

export const metadata = pageMetadata({
  title,
  description:
    "Browse free browser tools by category: text, developer, data and more. Every tool is private by design and runs entirely on your device.",
  path: "/categories",
});

/** Lists every category that has at least one tool. */
const CategoriesPage = () => (
  <Container className="space-y-10 py-12 sm:py-16">
    <div className="space-y-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Categories", path: "/categories" },
        ]}
      />
      <PageHeader
        title={title}
        lead="Pick a category to see every tool in it, with a short guide to what each one does."
      />
    </div>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {getActiveCategories().map((category) => (
        <li key={category.slug}>
          <CategoryCard category={category} />
        </li>
      ))}
    </ul>
  </Container>
);

export default CategoriesPage;
