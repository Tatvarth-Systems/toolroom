import Link from "next/link";
import { ArrowUpRight, Gift, ShieldCheck, Sparkles } from "lucide-react";

import { getAllTools } from "@/catalog";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

/** About page: what ToolRoom is, its principles, how to verify privacy and who builds it. */
const AboutPage = () => (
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

    <ul className="grid gap-4 md:grid-cols-3">
      {principles.map(({ icon: Icon, title, body }) => (
        <li key={title}>
          <Card className="h-full space-y-2 p-5">
            <Icon className="size-5 text-accent" aria-hidden="true" />
            <h2 className="text-base font-semibold">{title}</h2>
            <p className="text-sm leading-relaxed text-muted">{body}</p>
          </Card>
        </li>
      ))}
    </ul>

    <Prose>
      <h2>Why everything runs in your browser</h2>
      <p>
        Most free online tools upload what you give them to a server, process it
        there and send back the result. That is a lot of trust to place in a
        website you found a minute ago, especially for contracts, client data or
        API keys.
      </p>
      <p>
        Modern browsers are powerful enough to do this work themselves, so
        ToolRoom tools do. Once a tool has loaded, it doesn’t need a server to
        do its work: results appear without a round trip, and there is nothing
        of yours on our side to store, sell or leak.
      </p>
      <p>
        Your preferences, such as the theme and the tools you save, are kept in
        your browser’s own storage, never in an account on our side. The{" "}
        <Link href="/privacy">privacy policy</Link> lists exactly what is
        stored.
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
        , a software engineering company that designs, builds and runs software
        for businesses and critical operations. ToolRoom is where we share
        small, useful tools with everyone, for free. The catalog grows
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

    <div className="flex flex-wrap gap-3">
      <Link href="/tools" className={buttonVariants({ size: "lg" })}>
        Browse all tools
      </Link>
      <ExternalLink
        href={companyLink("about-cta")}
        className={buttonVariants({ variant: "secondary", size: "lg" })}
      >
        Visit {siteConfig.companyName}
        <ArrowUpRight aria-hidden="true" />
      </ExternalLink>
    </div>
  </Container>
);

export default AboutPage;
