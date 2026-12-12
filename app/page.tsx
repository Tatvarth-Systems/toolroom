import Link from "next/link";
import { ArrowRight, Gift, ShieldCheck, Zap } from "lucide-react";

import {
  getActiveAudiences,
  getActiveCategories,
  getAllTools,
  getFeaturedTools,
} from "@/catalog";
import { AudienceLinks } from "@/components/catalog/audience-links";
import { CategoryCard } from "@/components/catalog/category-card";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { YourTools } from "@/components/home/your-tools";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { jsonLdGraph, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

const promises = [
  {
    icon: ShieldCheck,
    title: "Private by design",
    body: "Tools run on your device. Your text, files and data are never uploaded, stored or seen by anyone else.",
  },
  {
    icon: Gift,
    title: "Free, no strings",
    body: "No sign-up, no trial, no daily limits and no watermarks. Open a tool and use it.",
  },
  {
    icon: Zap,
    title: "Instant and offline-ready",
    body: "Nothing waits on a server, so results appear as you type, and tools keep working if your connection drops.",
  },
] as const;

/** Renders a section heading with an optional "see all" link. */
const SectionHeading = ({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) => (
  <div className="flex items-baseline justify-between gap-4">
    <h2 id={id} className="text-2xl font-bold sm:text-3xl">
      {title}
    </h2>
    {href && (
      <Link
        href={href}
        className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted hover:text-accent"
      >
        {linkLabel}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    )}
  </div>
);

/** Home page: search-first hero, the visitor's own tools, featured tools, categories and roles. */
const HomePage = () => {
  const toolCount = getAllTools().length;
  const featured = getFeaturedTools(6);
  const categories = getActiveCategories();
  const audiences = getActiveAudiences();

  return (
    <div className="space-y-20 pb-8">
      <JsonLd data={jsonLdGraph([websiteJsonLd(), organizationJsonLd()])} />

      <section className="relative overflow-hidden border-b border-border">
        {/* Faint workshop grid, faded toward the edges. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)] bg-[size:40px_40px] opacity-60"
        />
        <Container className="relative space-y-8 py-16 sm:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
            <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
            {toolCount} free tools · Nothing leaves your device
          </p>
          <div className="max-w-3xl space-y-5">
            <h1 className="text-4xl font-bold sm:text-6xl">
              Free tools that run{" "}
              <span className="text-accent">in your browser.</span>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted">
              Handy everyday tools for text, code and more. No sign-ups, no
              uploads and no limits, because every tool works right here on your
              device.
            </p>
          </div>
          <div className="space-y-3">
            <SearchTrigger toolCount={toolCount} />
            <p className="text-sm text-muted">
              Popular:{" "}
              {featured.slice(0, 4).map((tool, index) => (
                <span key={tool.slug}>
                  {index > 0 && ", "}
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="font-medium text-foreground underline-offset-4 hover:text-accent hover:underline"
                  >
                    {tool.name}
                  </Link>
                </span>
              ))}
            </p>
          </div>
        </Container>
      </section>

      <YourTools />

      <section aria-labelledby="featured">
        <Container className="space-y-6">
          <SectionHeading
            id="featured"
            title="Popular tools"
            href="/tools"
            linkLabel="All tools"
          />
          <ToolGrid tools={featured} />
        </Container>
      </section>

      <section aria-labelledby="categories">
        <Container className="space-y-6">
          <SectionHeading
            id="categories"
            title="Browse by category"
            href="/categories"
            linkLabel="All categories"
          />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.slug}>
                <CategoryCard category={category} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="roles">
        <Container className="space-y-6">
          <SectionHeading id="roles" title="Find tools for your work" />
          <AudienceLinks audiences={audiences} />
        </Container>
      </section>

      <section aria-labelledby="why">
        <Container className="space-y-6">
          <h2 id="why" className="text-2xl font-bold sm:text-3xl">
            Why ToolRoom
          </h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {promises.map(({ icon: Icon, title, body }) => (
              <li
                key={title}
                className="space-y-3 rounded-card border border-border bg-surface p-6"
              >
                <Icon
                  className="size-6 text-accent-bright"
                  aria-hidden="true"
                />
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="text-sm leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </div>
  );
};

export default HomePage;
