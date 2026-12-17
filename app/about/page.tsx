import Link from "next/link";
import { ArrowUpRight, Gift, ShieldCheck, Sparkles } from "lucide-react";

import {
  getAllGroups,
  getAllTools,
  getCategoryOverview,
  getPlannedTools,
} from "@/catalog";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { MailLink } from "@/components/ui/mail-link";
import { PageHeader } from "@/components/ui/page-header";
import { Prose } from "@/components/ui/prose";
import { pageMetadata } from "@/lib/seo";
import { companyLink, siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: "About ToolRoom",
  description:
    "ToolRoom is a growing collection of free, private browser tools built by Tatvarth Systems. Every tool runs on your device, with no sign-ups or uploads.",
  path: "/about",
});

const principles = [
  {
    icon: ShieldCheck,
    title: "Your data stays with you",
    body: "Tools run in your browser. What you type, paste or open is processed on your device and never sent to us. If a tool ever needs a server, its page says so.",
  },
  {
    icon: Gift,
    title: "Free to use",
    body: "No account, trial or sign-up, and no watermarks on your results. Open a tool and use it.",
  },
  {
    icon: Sparkles,
    title: "Small tools, done well",
    body: "Each tool does one job, explains itself and handles the awkward cases, so you can trust the result.",
  },
] as const;

/** About page: what ToolRoom is, the catalog at a glance, its principles, how to verify privacy and who builds it. */
const AboutPage = () => {
  const stats = [
    { value: getAllTools().length, label: "tools live" },
    { value: getPlannedTools().length, label: "on the way" },
    { value: getCategoryOverview().length, label: "categories" },
    { value: getAllGroups().length, label: "tool groups" },
  ];

  return (
    <Container className="space-y-14 py-12 sm:py-16">
      <div className="space-y-6">
        <Breadcrumbs
          crumbs={[
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]}
        />
        <PageHeader
          title="About ToolRoom"
          lead={`${siteConfig.name} is a collection of ${getAllTools().length} free tools for everyday jobs, from counting words to formatting JSON. Every one of them runs entirely in your browser.`}
        />
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col-reverse gap-1 bg-surface px-5 py-4"
          >
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className="font-display text-3xl font-semibold tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="principles" className="space-y-5">
        <h2 id="principles" className="text-xl font-semibold sm:text-2xl">
          What we hold to
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {principles.map(({ icon: Icon, title, body }, index) => (
            <li
              key={title}
              className="relative space-y-3 rounded-card border border-border bg-surface p-5"
            >
              <span className="absolute top-5 right-5 font-mono text-xs text-muted">
                0{index + 1}
              </span>
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent-soft text-accent ring-1 ring-current/15 ring-inset">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <Prose>
        <h2>Why everything runs in your browser</h2>
        <p>
          Most free online tools upload what you give them to a server, process
          it there and send back the result. That is a lot of trust to place in
          a website you found a minute ago, especially for contracts, client
          data or API keys.
        </p>
        <p>
          Modern browsers are powerful enough to do this work themselves, so
          ToolRoom tools do. Once a tool has loaded, it doesn’t need a server to
          do its work: results appear without a round trip, and there is nothing
          of yours on our side to store, sell or leak.
        </p>
        <p>
          Your preferences, such as the theme and the tools you save, are kept
          in your browser’s own storage, never in an account on our side. The{" "}
          <ExternalLink href={siteConfig.privacyUrl}>
            privacy policy
          </ExternalLink>{" "}
          lists exactly what is stored.
        </p>
        <h3>Check it yourself</h3>
        <p>
          Open your browser’s developer tools, switch to the Network tab and use
          any tool. You will see the page’s own files load, but nothing you type
          or open is sent anywhere.
        </p>

        <h2>Who builds ToolRoom</h2>
        <p>
          ToolRoom is built and maintained by{" "}
          <ExternalLink href={companyLink("about")}>
            {siteConfig.legalName}
          </ExternalLink>
          , a software engineering company that designs, builds and runs
          software for businesses and critical operations. ToolRoom is where we
          share small, useful tools with everyone, for free. The catalog grows
          regularly, and you can see what is on the way in each{" "}
          <Link href="/categories">category</Link>.
        </p>
        <p>
          If one of your daily tasks deserves a tool,{" "}
          <MailLink subject="Tool request">tell us about it</MailLink>. And if
          your business needs something bigger, built around how you work, we
          would be glad to hear about that too.
        </p>
      </Prose>

      <div className="flex flex-col gap-5 rounded-card border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            Ready to get something done?
          </h2>
          <p className="text-sm text-muted">
            Open a tool, or tell us what you would like to see next.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/tools" className={buttonVariants()}>
            Browse all tools
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({ variant: "secondary" })}
          >
            Contact us
          </Link>
          <ExternalLink
            href={companyLink("about-cta")}
            className={buttonVariants({ variant: "ghost" })}
          >
            Visit {siteConfig.companyName}
            <ArrowUpRight aria-hidden="true" />
          </ExternalLink>
        </div>
      </div>
    </Container>
  );
};

export default AboutPage;
