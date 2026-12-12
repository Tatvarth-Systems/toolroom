import Link from "next/link";
import { ArrowRight, Gift, MonitorSmartphone, ShieldCheck } from "lucide-react";

import {
  getActiveAudiences,
  getAllTools,
  getCategoryOverview,
  getFeaturedTools,
  getNewestTools,
  getPlannedTools,
  getStartHereTools,
} from "@/catalog";
import type { FaqItem } from "@/catalog/types";
import { CategoryIndex } from "@/components/catalog/category-index";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { RoleTabs } from "@/components/home/role-tabs";
import { YourTools } from "@/components/home/your-tools";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { JsonLd } from "@/components/seo/json-ld";
import { Faq } from "@/components/tool/faq";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  faqJsonLd,
  jsonLdGraph,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { pluralize } from "@/lib/utils";

const promises = [
  {
    icon: ShieldCheck,
    title: "Runs on your device",
    body: "Your text and files are processed in your browser, not uploaded.",
  },
  {
    icon: Gift,
    title: "Free to use",
    body: "No account, trial or sign-up. Open a tool and use it.",
  },
  {
    icon: MonitorSmartphone,
    title: "Works anywhere",
    body: "Any modern browser on a laptop, tablet or phone. Nothing to install.",
  },
] as const;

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
    question: "Do I need to install anything?",
    answer:
      "No. ToolRoom works in any modern browser on Windows, macOS, Linux, Android and iOS. Open the page and the tool is ready.",
  },
  {
    question: "Who makes ToolRoom?",
    answer: `ToolRoom is built and maintained by ${siteConfig.legalName}, a software engineering company. New tools are added to the catalog regularly, and requests help decide what comes next.`,
  },
];

/** Home page: search-first intro, popular tools, category index, tools by role, privacy explainer and FAQ. */
const HomePage = () => {
  const toolCount = getAllTools().length;
  const plannedCount = getPlannedTools().length;
  const categoryCount = getCategoryOverview().length;
  const featured = getFeaturedTools(6);
  const newest = getNewestTools(6);
  const roles = getActiveAudiences();

  return (
    <div className="space-y-16 pb-8 sm:space-y-20">
      <JsonLd
        data={jsonLdGraph([
          websiteJsonLd(),
          organizationJsonLd(),
          faqJsonLd(homeFaq),
        ])}
      />

      <section className="border-b border-border">
        <Container className="space-y-8 py-12 sm:py-16">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-xs text-muted">
              {pluralize(toolCount, "tool")} live · {plannedCount} on the way ·{" "}
              {categoryCount} categories
            </p>
            <h1 className="text-4xl font-semibold sm:text-5xl">
              Free, private tools that run in your browser
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted">
              Everyday utilities for text, code, data, files and numbers.
              Nothing you enter is uploaded: every tool does its work on your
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
          <ul className="grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
            {promises.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-3">
                <Icon
                  className="mt-0.5 size-5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-sm text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* The sidebar shows saved and recent tools from lg up; below that they live here. */}
      <YourTools className="lg:hidden" />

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

      <section aria-labelledby="categories">
        <Container className="space-y-5">
          <SectionHeading
            id="categories"
            title="Browse by category"
            description="Every category is split into groups of tools that do related jobs."
            href="/categories"
            linkLabel="All categories"
          />
          <CategoryIndex showDescriptions={false} />
        </Container>
      </section>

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
                      className="inline-flex items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-accent"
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

      {/* Until the catalog outgrows the featured list, "recently added" would only repeat it. */}
      {toolCount > featured.length && (
        <section aria-labelledby="newest">
          <Container className="space-y-5">
            <SectionHeading id="newest" title="Recently added" />
            <ToolGrid tools={newest} />
          </Container>
        </section>
      )}

      <section aria-labelledby="privacy">
        <Container>
          <div className="grid gap-8 rounded-card border border-border bg-surface p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
            <div className="space-y-3">
              <h2 id="privacy" className="text-xl font-semibold sm:text-2xl">
                Your data stays on your device
              </h2>
              <p className="leading-relaxed text-muted">
                Most online tools upload what you give them to a server and send
                back the result. ToolRoom tools do the work inside your browser
                instead, so contracts, client data, API keys and personal photos
                never leave your device, and there is nothing of yours on our
                side to leak.
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
              >
                How ToolRoom works
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-3">
              <h3 className="text-base font-semibold tracking-tight">
                Check it yourself
              </h3>
              <ol className="space-y-2 text-sm text-muted">
                {[
                  "Open your browser's developer tools and select the Network tab.",
                  "Use any tool: type, paste or open a file.",
                  "Watch the requests: the page's own files load, but nothing you enter is sent.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded border border-border bg-surface-muted font-mono text-[11px] text-foreground">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      <section aria-label="Frequently asked questions">
        <Container>
          <div className="max-w-3xl">
            <Faq items={homeFaq} />
          </div>
        </Container>
      </section>
    </div>
  );
};

export default HomePage;
