import Link from "next/link";

import { getActiveAudiences, getStartHereTools } from "@/catalog";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { breadcrumbJsonLd, jsonLdGraph, pageMetadata } from "@/lib/seo";
import { pluralize } from "@/lib/utils";

const title = "Tools by role";

export const metadata = pageMetadata({
  title,
  description:
    "Free browser tools picked for developers, writers, students, designers and more. Find the tools that fit your work, all private and free.",
  path: "/for",
});

/** Lists every role that has tools, each with its most useful tools as shortcuts. */
const AudiencesPage = () => {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: title, path: "/for" },
  ];

  return (
    <Container className="space-y-10 py-10 sm:py-14">
      <JsonLd data={jsonLdGraph([breadcrumbJsonLd(crumbs)])} />
      <div className="space-y-6">
        <Breadcrumbs crumbs={crumbs} />
        <PageHeader
          title={title}
          lead="Not sure where to start? Pick what you do and see the tools that help most with that work."
        />
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {getActiveAudiences().map((audience) => {
          const Icon = audience.icon;
          return (
            <li
              key={audience.slug}
              className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 transition-colors hover:border-border-strong"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent ring-1 ring-current/15 ring-inset">
                  <Icon className="size-[1.125rem]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold tracking-tight">
                    <Link
                      href={`/for/${audience.slug}`}
                      className="hover:text-accent"
                    >
                      {audience.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-muted">
                    {pluralize(audience.toolCount, "tool")}
                  </p>
                </div>
              </div>
              <p className="line-clamp-2 text-sm leading-snug text-muted">
                {audience.description}
              </p>
              <ul className="mt-auto flex flex-wrap gap-x-3 gap-y-1 border-t border-border pt-3 text-sm">
                {getStartHereTools(audience.slug, 3).map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="transition-colors hover:text-accent"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </Container>
  );
};

export default AudiencesPage;
