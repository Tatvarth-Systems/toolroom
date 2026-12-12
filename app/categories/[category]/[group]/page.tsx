import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import {
  getAllGroups,
  getCategory,
  getGroup,
  getGroupsWithCounts,
  getPlannedTools,
  getToolsByGroup,
} from "@/catalog";
import { CollectionHeader } from "@/components/catalog/collection-header";
import { ComingSoonList } from "@/components/catalog/coming-soon-list";
import { RequestCallout } from "@/components/catalog/request-callout";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { Faq } from "@/components/tool/faq";
import { Container } from "@/components/ui/container";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  faqJsonLd,
  groupMetadata,
  jsonLdGraph,
  type Crumb,
} from "@/lib/seo";
import { cn, describeToolCounts } from "@/lib/utils";

// Every group of every category has a page; unknown groups are a 404.
export const dynamicParams = false;

/** Lists every category and group pair for static generation. */
export const generateStaticParams = () =>
  getAllGroups().map(({ category, group }) => ({
    category: category.slug,
    group: group.slug,
  }));

/** Builds the group page's title, description and canonical URL. */
export const generateMetadata = async ({
  params,
}: PageProps<"/categories/[category]/[group]">): Promise<Metadata> => {
  const { category: categorySlug, group: groupSlug } = await params;
  const category = getCategory(categorySlug);
  const group = getGroup(categorySlug, groupSlug);
  return category && group ? groupMetadata(category, group) : {};
};

/** Group page: SEO intro, the group's live and planned tools, FAQ and sibling groups. */
const GroupPage = async ({
  params,
}: PageProps<"/categories/[category]/[group]">) => {
  const { category: categorySlug, group: groupSlug } = await params;
  const category = getCategory(categorySlug);
  const group = getGroup(categorySlug, groupSlug);
  if (!category || !group) notFound();

  const tools = getToolsByGroup(category.slug, group.slug);
  const planned = getPlannedTools(category.slug, group.slug);
  const categoryPath = `/categories/${category.slug}`;
  const path = `${categoryPath}/${group.slug}`;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: category.name, path: categoryPath },
    { name: group.name, path },
  ];
  const siblings = getGroupsWithCounts(category.slug);

  return (
    <Container className="space-y-12 py-10 sm:py-14">
      <JsonLd
        data={jsonLdGraph([
          collectionJsonLd({
            name: group.title,
            description: group.description,
            path,
            tools,
          }),
          breadcrumbJsonLd(crumbs),
          faqJsonLd(group.faq ?? []),
        ])}
      />
      <CollectionHeader
        crumbs={crumbs}
        icon={category.icon}
        tone={category.tone}
        eyebrow={category.name}
        title={group.title}
        intro={group.intro}
        meta={describeToolCounts(tools.length, planned.length)}
      />

      {tools.length > 0 && (
        <section aria-labelledby="group-tools" className="space-y-4">
          <h2 id="group-tools" className="sr-only">
            {group.name}
          </h2>
          <ToolGrid tools={tools} />
        </section>
      )}

      {planned.length > 0 && (
        <section aria-labelledby="group-planned" className="space-y-4">
          <h2 id="group-planned" className="text-lg font-semibold">
            Coming soon
          </h2>
          <ComingSoonList tools={planned} />
        </section>
      )}

      <RequestCallout
        title={
          tools.length === 0
            ? "Need one of these sooner?"
            : "Don't see the tool you need?"
        }
        body={
          tools.length === 0
            ? "Tell us which tool you need first. Requests decide what gets built next."
            : undefined
        }
        subject={`Tool request: ${group.name}`}
      />

      {group.faq && group.faq.length > 0 && (
        <div className="max-w-3xl">
          <Faq items={group.faq} />
        </div>
      )}

      <nav aria-labelledby="sibling-groups" className="space-y-3">
        <h2 id="sibling-groups" className="text-lg font-semibold">
          More in {category.name}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {siblings.map((sibling) => {
            const current = sibling.slug === group.slug;
            return (
              <li key={sibling.slug}>
                <Link
                  href={`${categoryPath}/${sibling.slug}`}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors",
                    current
                      ? "border-accent-bright bg-accent-soft font-medium text-accent"
                      : "border-border-strong bg-surface hover:border-accent-bright hover:text-accent",
                  )}
                >
                  {sibling.name}
                  {sibling.toolCount > 0 && (
                    <span className="font-mono text-xs text-muted">
                      {sibling.toolCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href={categoryPath}
          className="inline-flex items-center gap-1 pt-2 text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to {category.name}
        </Link>
      </nav>
    </Container>
  );
};

export default GroupPage;
