import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getCategory,
  getCategoryOverview,
  getGroupsWithCounts,
  getPlannedTools,
  getToolsByCategory,
} from "@/catalog";
import { toneDotClasses } from "@/catalog/tones";
import { CollectionHeader } from "@/components/catalog/collection-header";
import { GroupSection } from "@/components/catalog/group-section";
import { RequestCallout } from "@/components/catalog/request-callout";
import { JsonLd } from "@/components/seo/json-ld";
import { Faq } from "@/components/tool/faq";
import { Container } from "@/components/ui/container";
import {
  breadcrumbJsonLd,
  categoryMetadata,
  collectionJsonLd,
  faqJsonLd,
  jsonLdGraph,
  type Crumb,
} from "@/lib/seo";
import { cn, describeToolCounts } from "@/lib/utils";

// Every category has a page from day one; tools still being built show as "Coming soon".
export const dynamicParams = false;

/** Lists every category for static generation. */
export const generateStaticParams = () =>
  getCategoryOverview().map((category) => ({ category: category.slug }));

/** Builds the category page's title, description and canonical URL. */
export const generateMetadata = async ({
  params,
}: PageProps<"/categories/[category]">): Promise<Metadata> => {
  const category = getCategory((await params).category);
  return category ? categoryMetadata(category) : {};
};

/** Category hub: SEO intro, a jump list of groups, each group's live and planned tools, FAQ and other categories. */
const CategoryPage = async ({
  params,
}: PageProps<"/categories/[category]">) => {
  const category = getCategory((await params).category);
  if (!category) notFound();

  const tools = getToolsByCategory(category.slug);
  const planned = getPlannedTools(category.slug);
  const groups = getGroupsWithCounts(category.slug);
  const path = `/categories/${category.slug}`;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: category.name, path },
  ];
  const others = getCategoryOverview().filter(
    (other) => other.slug !== category.slug,
  );

  return (
    <Container className="space-y-12 py-10 sm:py-14">
      <JsonLd
        data={jsonLdGraph([
          collectionJsonLd({
            name: category.title,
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
        meta={describeToolCounts(tools.length, planned.length)}
      >
        <nav aria-label={`${category.shortName} groups`} className="pt-2">
          <ul className="flex flex-wrap gap-2">
            {groups.map((group) => (
              <li key={group.slug}>
                <Link
                  href={`#${group.slug}`}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm transition-colors hover:border-accent-bright hover:text-accent",
                    group.toolCount > 0
                      ? "border-border-strong bg-surface font-medium text-foreground"
                      : "border-border bg-surface-muted text-muted",
                  )}
                >
                  {group.toolCount > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        toneDotClasses[category.tone],
                      )}
                    />
                  )}
                  {group.name}
                  {group.toolCount > 0 && (
                    <span className="font-mono text-xs text-muted">
                      {group.toolCount}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </CollectionHeader>

      {tools.length === 0 && (
        <RequestCallout
          title={`${category.name} are on the way`}
          body="The tools below are being built. Tell us which one you need first, or suggest one we haven't listed."
          subject={`Tool request: ${category.shortName}`}
        />
      )}

      <div className="space-y-12">
        {category.groups.map((group) => (
          <GroupSection
            key={group.slug}
            categorySlug={category.slug}
            group={group}
          />
        ))}
      </div>

      {category.faq && category.faq.length > 0 && (
        <div className="max-w-3xl">
          <Faq items={category.faq} />
        </div>
      )}

      {tools.length > 0 && <RequestCallout />}

      <nav aria-labelledby="other-categories" className="space-y-3">
        <h2 id="other-categories" className="text-lg font-semibold">
          More categories
        </h2>
        <ul className="flex flex-wrap gap-2">
          {others.map((other) => (
            <li key={other.slug}>
              <Link
                href={`/categories/${other.slug}`}
                className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface px-3 py-1.5 text-sm transition-colors hover:border-accent-bright hover:text-accent"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    toneDotClasses[other.tone],
                  )}
                />
                {other.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
};

export default CategoryPage;
