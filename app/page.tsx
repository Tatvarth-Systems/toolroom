import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  getActiveAudiences,
  getAllTools,
  getCategory,
  getCategoryOverview,
  getFeaturedTools,
  getNewestTools,
  getPlannedTools,
  getStartHereTools,
  getTool,
} from "@/catalog";
import { toneDotClasses } from "@/catalog/tones";
import type { FaqItem } from "@/catalog/types";
import { CategoryIndex } from "@/components/catalog/category-index";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { HeroWorkbench } from "@/components/home/hero-workbench";
import { PrivacyFlow } from "@/components/home/privacy-flow";
import { RoleTabs } from "@/components/home/role-tabs";
import { YourTools } from "@/components/home/your-tools";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { JsonLd } from "@/components/seo/json-ld";
import { FaqList } from "@/components/tool/faq";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  faqJsonLd,
  jsonLdGraph,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

// Set here, not in the layout, where every page without its own canonical would
// inherit it. Title, description and share image come from the layout.
export const metadata: Metadata = { alternates: { canonical: "/" } };

const homeFaq: readonly FaqItem[] = [
  {
    question: "Is ToolRoom really free?",
    answer:
      "Yes. Every tool on ToolRoom is free to use for personal or commercial work. There is no account to create, no trial and no sign-up.",
  },
  {
    question: "Are my files and text uploaded anywhere?",
    answer:
      "No. Tools do their work in your browser, so what you type, paste or open stays on your device and is never sent to our servers. If a tool ever needs a server for part of its job, its page will say so clearly.",
  },
  {
    question: "How can I check that nothing is uploaded?",
    answer:
      "Open your browser's developer tools, switch to the Network tab and use any tool. You will see the page's own files load, but nothing you enter is sent anywhere.",
  },
  {
    question: "Do the tools work for my country?",
    answer:
      "Most tools work the same everywhere. Money tools open in your region's currency, and there are separate calculators for pay, tax and property in the US, UK, Canada, Australia, the UAE, India and the EU.",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "No. ToolRoom works in any modern browser on Windows, macOS, Linux, Android and iOS. Open the page and the tool is ready.",
  },
  {
    question: "Who makes ToolRoom?",
    answer: `ToolRoom is built and maintained by ${siteConfig.legalName}, a software engineering company. New tools are added to the catalog regularly, and requests help decide what comes next.`,
  },
];

/** Home page: split hero with a live tool, category board, popular tools, roles, how privacy works and FAQ. */
const HomePage = () => {
  const toolCount = getAllTools().length;
  const plannedCount = getPlannedTools().length;
  const categories = getCategoryOverview();
  const featured = getFeaturedTools(6);
  const newest = getNewestTools(6);
  const roles = getActiveAudiences();
  const demoTool = getTool("word-counter");
  const stats = [
    { value: toolCount, label: toolCount === 1 ? "tool live" : "tools live" },
    { value: plannedCount, label: "on the way" },
    { value: categories.length, label: "categories" },
  ];

  return (
    <div className="space-y-16 pb-8 sm:space-y-20">
      <JsonLd
        data={jsonLdGraph([
          websiteJsonLd(),
          organizationJsonLd(),
          faqJsonLd(homeFaq),
        ])}
      />

      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-pegboard [mask-image:radial-gradient(ellipse_80%_90%_at_85%_10%,black,transparent_75%)]"
        />
        <Container
          className={cn(
            "relative grid gap-12 py-12 sm:py-16",
            demoTool &&
              "xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:items-center",
          )}
        >
          <div className="space-y-8">
            <div className="space-y-5">
              <ul
                className="flex flex-wrap gap-2"
                aria-label="Catalog at a glance"
              >
                {stats.map((stat) => (
                  <li
                    key={stat.label}
                    className="rounded-full border border-border-strong bg-surface px-2.5 py-0.5 text-xs text-muted"
                  >
                    <span className="font-mono font-semibold text-foreground tabular-nums">
                      {stat.value}
                    </span>{" "}
                    {stat.label}
                  </li>
                ))}
              </ul>
              <h1 className="text-4xl font-semibold sm:text-5xl">
                Free, private tools that{" "}
                <span className="text-accent">run in your browser</span>
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted">
                Everyday utilities for text, code, data, files and numbers.
                Nothing you enter is uploaded: every tool does its work on your
                device.
              </p>
            </div>
            <div className="space-y-3">
              <SearchTrigger toolCount={toolCount} />
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-muted">Popular:</span>
                {featured.slice(0, 4).map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 font-medium transition-colors hover:border-accent-bright hover:text-accent"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        toneDotClasses[
                          getCategory(tool.category)?.tone ?? "stone"
                        ],
                      )}
                    />
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {demoTool && <HeroWorkbench tool={demoTool} />}
        </Container>
      </section>

      {/* The sidebar shows saved and recent tools from lg up; below that they live here. */}
      <YourTools className="lg:hidden" />

      <section aria-labelledby="categories">
        <Container className="space-y-5">
          <SectionHeading
            id="categories"
            title="Browse by category"
            description="Every category is split into groups of tools that do related jobs. Open a category, or jump straight to a group."
            href="/categories"
            linkLabel="All categories"
          />
          <CategoryIndex showDescriptions={false} />
        </Container>
      </section>

      <section aria-labelledby="popular">
        <Container className="space-y-5">
          <SectionHeading
            id="popular"
            title="Popular tools"
            href="/tools"
            linkLabel="All tools"
          />
          <ToolGrid tools={featured} />
        </Container>
      </section>

      {/* Until the catalog outgrows the featured list, "recently added" would only repeat it. */}
      {toolCount > featured.length && (
        <section aria-labelledby="newest">
          <Container className="space-y-5">
            <SectionHeading id="newest" title="Recently added" />
            <ToolGrid tools={newest} />
          </Container>
        </section>
      )}

      {roles.length > 0 && (
        <section aria-labelledby="roles">
          <Container className="space-y-5">
            <SectionHeading
              id="roles"
              title="Tools for your work"
              description="Pick what you do to see the tools that help most."
              href="/for"
              linkLabel="All roles"
            />
            <RoleTabs
              tabs={roles.map((role) => ({
                slug: role.slug,
                label: role.name,
                panel: (
                  <div className="space-y-4">
                    <ToolGrid tools={getStartHereTools(role.slug)} />
                    <Link
                      href={`/for/${role.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
                    >
                      {role.title}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                ),
              }))}
            />
          </Container>
        </section>
      )}

      <Container>
        <PrivacyFlow />
      </Container>

      <section aria-labelledby="faq">
        <Container className="grid gap-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-12">
          <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
            <h2 id="faq" className="text-xl font-semibold sm:text-2xl">
              Questions, answered
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              The short version: free, private and nothing to install. Still
              wondering about something?
            </p>
            <Link
              href="/contact"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              Contact us
            </Link>
          </div>
          <FaqList items={homeFaq} />
        </Container>
      </section>
    </div>
  );
};

export default HomePage;
