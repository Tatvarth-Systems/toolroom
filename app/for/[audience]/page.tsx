import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getActiveAudiences, getAudience, getToolsByAudience } from "@/catalog";
import { AudienceLinks } from "@/components/catalog/audience-links";
import { CollectionHeader } from "@/components/catalog/collection-header";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  jsonLdGraph,
  pageMetadata,
  type Crumb,
} from "@/lib/seo";

// Only audiences with public tools get a page.
export const dynamicParams = false;

/** Lists every audience that has at least one public tool. */
export const generateStaticParams = () =>
  getActiveAudiences().map((audience) => ({ audience: audience.slug }));

/** Builds the audience page's title, description and canonical URL. */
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

/** Audience landing page: SEO intro, the tools tagged for this role and links to other roles. */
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

  return (
    <Container className="space-y-12 py-12 sm:py-16">
      <JsonLd
        data={jsonLdGraph([
          collectionJsonLd({
            name: audience.title,
            description: audience.description,
            path,
            tools,
          }),
          breadcrumbJsonLd(crumbs),
        ])}
      />
      <CollectionHeader
        crumbs={crumbs}
        icon={audience.icon}
        tone="orange"
        title={audience.title}
        intro={audience.intro}
        toolCount={tools.length}
      />
      <ToolGrid tools={tools} />
      <nav aria-labelledby="other-roles" className="space-y-4">
        <h2 id="other-roles" className="text-xl font-bold">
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
