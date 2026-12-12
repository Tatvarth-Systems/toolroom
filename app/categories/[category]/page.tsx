import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getActiveCategories,
  getCategory,
  getToolsByCategory,
} from "@/catalog";
import { CollectionHeader } from "@/components/catalog/collection-header";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { Faq } from "@/components/tool/faq";
import { Container } from "@/components/ui/container";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  faqJsonLd,
  jsonLdGraph,
  pageMetadata,
  type Crumb,
} from "@/lib/seo";

// Only categories with public tools get a page; the rest 404 until their first tool ships.
export const dynamicParams = false;

/** Lists every category that has at least one public tool. */
export const generateStaticParams = () =>
  getActiveCategories().map((category) => ({ category: category.slug }));

/** Builds the category page's title, description and canonical URL. */
export const generateMetadata = async ({
  params,
}: PageProps<"/categories/[category]">): Promise<Metadata> => {
  const category = getCategory((await params).category);
  return category
    ? pageMetadata({
        title: category.title,
        description: category.description,
        path: `/categories/${category.slug}`,
      })
    : {};
};

/** Category landing page: SEO intro, every tool in the category, FAQ and links to other categories. */
const CategoryPage = async ({
  params,
}: PageProps<"/categories/[category]">) => {
  const category = getCategory((await params).category);
  const tools = category ? getToolsByCategory(category.slug) : [];
  if (!category || tools.length === 0) notFound();

  const path = `/categories/${category.slug}`;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: category.name, path },
  ];
  const others = getActiveCategories().filter((c) => c.slug !== category.slug);

  return (
    <Container className="space-y-12 py-12 sm:py-16">
      <JsonLd
        data={jsonLdGraph([
          collectionJsonLd({
            name: category.name,
            description: category.description,
            path,
            tools,
          }),
          breadcrumbJsonLd(crumbs),
          faqJsonLd(category.faq ?? []),
        ])}
      />
      <CollectionHeader
        crumbs={crumbs}
        icon={category.icon}
        tone={category.tone}
        title={category.title}
        intro={category.intro}
        toolCount={tools.length}
      />
      <ToolGrid tools={tools} />
      {category.faq && category.faq.length > 0 && (
        <div className="max-w-3xl">
          <Faq items={category.faq} />
        </div>
      )}
      {others.length > 0 && (
        <nav aria-labelledby="other-categories" className="space-y-4">
          <h2 id="other-categories" className="text-xl font-bold">
            More categories
          </h2>
          <ul className="flex flex-wrap gap-2">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={`/categories/${other.slug}`}
                  className="inline-flex rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-border-strong"
                >
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Container>
  );
};

export default CategoryPage;
