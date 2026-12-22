import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getAllTools,
  getCategory,
  getGroup,
  getRelatedTools,
  getTool,
} from "@/catalog";
import { getToolContent } from "@/catalog/content";
import { ActiveNav } from "@/components/layout/active-nav";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Faq } from "@/components/tool/faq";
import { HowTo } from "@/components/tool/how-to";
import { OnThisPage } from "@/components/tool/on-this-page";
import { RecordVisit } from "@/components/tool/record-visit";
import { RelatedTools } from "@/components/tool/related-tools";
import { RequestToolCard } from "@/components/tool/request-tool-card";
import { ToolArticle } from "@/components/tool/tool-article";
import { ToolHeader } from "@/components/tool/tool-header";
import { ToolRenderer } from "@/components/tool/tool-renderer";
import { ToolWorkbench } from "@/components/tool/tool-workbench";
import { UseCases } from "@/components/tool/use-cases";
import { Container } from "@/components/ui/container";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  jsonLdGraph,
  organizationJsonLd,
  toolJsonLd,
  toolMetadata,
  type Crumb,
} from "@/lib/seo";

// Every public tool is prerendered at build time; any other slug is a 404.
export const dynamicParams = false;

/** Lists every public tool slug for static generation. */
export const generateStaticParams = () =>
  getAllTools().map((tool) => ({ slug: tool.slug }));

/** Builds the tool page's title, description, canonical URL and social tags. */
export const generateMetadata = async ({
  params,
}: PageProps<"/tools/[slug]">): Promise<Metadata> => {
  const { slug } = await params;
  const tool = getTool(slug);
  return tool ? toolMetadata(tool) : {};
};

/** Formats an ISO date as e.g. "12 December 2026". */
const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/** Tool page: the interactive tool first, then how-to, explainer, uses, FAQ and related tools. */
const ToolPage = async ({ params }: PageProps<"/tools/[slug]">) => {
  const { slug } = await params;
  const tool = getTool(slug);
  const content = await getToolContent(slug);
  if (!tool || !content) notFound();

  const category = getCategory(tool.category);
  const group = getGroup(tool.category, tool.group);
  const categoryPath = `/categories/${tool.category}`;
  const groupPath = `${categoryPath}/${tool.group}`;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    ...(category ? [{ name: category.name, path: categoryPath }] : []),
    ...(group ? [{ name: group.name, path: groupPath }] : []),
    { name: tool.name, path: `/tools/${tool.slug}` },
  ];

  return (
    <Container className="space-y-8 py-8 sm:py-10">
      <JsonLd
        data={jsonLdGraph([
          toolJsonLd(tool),
          breadcrumbJsonLd(crumbs),
          faqJsonLd(content.faq),
          organizationJsonLd(),
        ])}
      />
      <RecordVisit slug={tool.slug} />
      <ActiveNav category={tool.category} group={tool.group} />

      <Breadcrumbs crumbs={crumbs} />
      <ToolHeader tool={tool} />

      <ToolWorkbench tool={tool}>
        <ToolRenderer slug={tool.slug} />
      </ToolWorkbench>

      <div className="grid grid-cols-1 gap-12 pt-6 lg:grid-cols-[minmax(0,1fr)_17rem] xl:gap-14">
        <article className="max-w-3xl space-y-12">
          <HowTo toolName={tool.name} steps={content.howTo} />
          <ToolArticle sections={content.sections} />
          <UseCases items={content.useCases} />
          <Faq items={content.faq} />
          <p className="border-t border-border pt-4 text-sm text-muted">
            Last updated{" "}
            <time dateTime={tool.updatedAt}>{formatDate(tool.updatedAt)}</time>
          </p>
        </article>
        <aside className="space-y-8 self-start lg:sticky lg:top-20 lg:border-l lg:border-border lg:pl-8">
          <div className="hidden lg:block">
            <OnThisPage content={content} />
          </div>
          <RelatedTools
            tools={getRelatedTools(tool.slug)}
            more={
              group && {
                label: `More in ${group.name}`,
                href: groupPath,
              }
            }
          />
          <RequestToolCard placement={`tool-${tool.slug}`} />
        </aside>
      </div>
    </Container>
  );
};

export default ToolPage;
