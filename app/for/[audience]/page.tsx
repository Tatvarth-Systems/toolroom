import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getActiveAudiences,
  getAudience,
  getCategoryOverview,
  getStartHereTools,
  getToolsByAudience,
} from "@/catalog";
import { AudienceLinks } from "@/components/catalog/audience-links";
import { CollectionHeader } from "@/components/catalog/collection-header";
import { RequestCallout } from "@/components/catalog/request-callout";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { Faq } from "@/components/tool/faq";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  faqJsonLd,
  jsonLdGraph,
  pageMetadata,
  type Crumb,
} from "@/lib/seo";
import { pluralize } from "@/lib/utils";

// Only roles with public tools get a page.
export const dynamicParams = false;

/** Lists every role that has at least one public tool. */
export const generateStaticParams = () =>
  getActiveAudiences().map((audience) => ({ audience: audience.slug }));

/** Builds the role page's title, description and canonical URL. */
export const generateMetadata = async ({
  params,
}: PageProps<"/for/[audience]">): Promise<Metadata> => {
  const audience = getAudience((await params).audience);
  return audience
    ? pageMetadata({
        title: audience.title,
        description: audience.description,
        path: `/for/${audience.slug}`,
      })
    : {};
};

/** Role page: "start here" picks, then every tool for the role grouped by category, FAQ and other roles. */
const AudiencePage = async ({ params }: PageProps<"/for/[audience]">) => {
  const audience = getAudience((await params).audience);
  const tools = audience ? getToolsByAudience(audience.slug) : [];
  if (!audience || tools.length === 0) notFound();

  const path = `/for/${audience.slug}`;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Tools by role", path: "/for" },
    { name: audience.name, path },
  ];
  const startHere = getStartHereTools(audience.slug, 3);
  const byCategory = getCategoryOverview()
    .map((category) => ({
      category,
      tools: tools.filter((tool) => tool.category === category.slug),
    }))
    .filter((section) => section.tools.length > 0);
  // With only a handful of tools, "start here" would just repeat the full list.
  const showStartHere = tools.length > startHere.length;

  return (
    <Container className="space-y-12 py-10 sm:py-14">
      <JsonLd
        data={jsonLdGraph([
          collectionJsonLd({
            name: audience.title,
            description: audience.description,
            path,
            tools,
          }),
          breadcrumbJsonLd(crumbs),
          faqJsonLd(audience.faq ?? []),
        ])}
      />
      <CollectionHeader
        crumbs={crumbs}
        icon={audience.icon}
        tone="stone"
        title={audience.title}
        intro={audience.intro}
        meta={pluralize(tools.length, "tool")}
      />

      {showStartHere && (
        <section aria-labelledby="start-here" className="space-y-4">
          <SectionHeading
            id="start-here"
            title="Start here"
            description={`The tools ${audience.name.toLowerCase()} reach for most.`}
          />
          <ToolGrid tools={startHere} />
        </section>
      )}

      {byCategory.map(({ category, tools: categoryTools }) => (
        <section
          key={category.slug}
          aria-labelledby={`role-${category.slug}`}
          className="space-y-4"
        >
          <SectionHeading
            id={`role-${category.slug}`}
            title={category.name}
            href={`/categories/${category.slug}`}
            linkLabel="View category"
          />
          <ToolGrid tools={categoryTools} />
        </section>
      ))}

      {audience.faq && audience.faq.length > 0 && (
        <div className="max-w-3xl">
          <Faq items={audience.faq} />
        </div>
      )}

      <RequestCallout
        title={`Missing a tool ${audience.name.toLowerCase()} need?`}
        subject={`Tool request for ${audience.name.toLowerCase()}`}
      />

      <nav aria-labelledby="other-roles" className="space-y-3">
        <h2 id="other-roles" className="text-lg font-semibold">
          Tools for other roles
        </h2>
        <AudienceLinks
          audiences={getActiveAudiences()}
          activeSlug={audience.slug}
        />
      </nav>
    </Container>
  );
};

export default AudiencePage;
