import {
  Briefcase,
  Bug,
  Check,
  Lightbulb,
  Mail,
  type LucideIcon,
} from "lucide-react";

import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { MailLink } from "@/components/ui/mail-link";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/seo";
import { companyLink, siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Request a new tool, report a problem with an existing one, or talk to Tatvarth Systems about building custom software for your business.",
  path: "/contact",
});

type Channel = {
  icon: LucideIcon;
  title: string;
  body: string;
  link: { kind: "mail"; subject: string } | { kind: "external"; href: string };
  cta: string;
};

const ctaClass = buttonVariants({
  variant: "secondary",
  size: "sm",
  className: "self-start sm:self-center",
});

const channels: Channel[] = [
  {
    icon: Lightbulb,
    title: "Request a tool",
    body: "Tell us what you were trying to do and what would have helped. Requests shape what we build next.",
    link: { kind: "mail", subject: "Tool request" },
    cta: "Suggest a tool",
  },
  {
    icon: Bug,
    title: "Report a problem",
    body: "Something broken or giving a wrong result? Include the tool name, your browser and, if you can, an example input.",
    link: { kind: "mail", subject: "Problem report" },
    cta: "Report a problem",
  },
  {
    icon: Briefcase,
    title: "Work with Tatvarth Systems",
    body: "Need software built around your own workflow? The team behind ToolRoom builds custom software for businesses.",
    link: { kind: "external", href: companyLink("contact") },
    cta: `Visit ${siteConfig.companyName}`,
  },
];

const beforeYouWrite = [
  "Name the tool, or paste its link.",
  "Say which browser and device you used.",
  "Describe what you expected and what happened instead.",
  "Share a small example input, never real client or personal data.",
] as const;

/** Contact page: three reasons to get in touch, the address to copy and tips for a useful report (no forms, no tracking). */
const ContactPage = () => (
  <Container className="space-y-12 py-12 sm:py-16">
    <div className="space-y-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />
      <PageHeader
        title="Get in touch"
        lead="Ideas, problems and project enquiries all land in the same inbox, read by the team that builds ToolRoom."
      />
    </div>

    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
      <ul className="space-y-3">
        {channels.map(({ icon: Icon, title, body, link, cta }) => (
          <li key={title}>
            <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent ring-1 ring-current/15 ring-inset">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex-1 space-y-1">
                <h2 className="text-base font-semibold">{title}</h2>
                <p className="text-sm leading-relaxed text-muted">{body}</p>
              </div>
              {link.kind === "external" ? (
                <ExternalLink href={link.href} showIcon className={ctaClass}>
                  {cta}
                </ExternalLink>
              ) : (
                <MailLink subject={link.subject} className={ctaClass}>
                  {cta}
                </MailLink>
              )}
            </Card>
          </li>
        ))}
      </ul>

      <aside className="space-y-4 self-start">
        <Card className="space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Mail className="size-4 text-accent" aria-hidden="true" />
            <h2 className="text-base font-semibold">Email us</h2>
          </div>
          <MailLink className="block font-mono text-sm font-medium break-all text-accent underline-offset-4 hover:underline" />
          <CopyButton value={siteConfig.contactEmail} label="Copy address" />
        </Card>
        <section
          aria-labelledby="before-you-write"
          className="space-y-3 rounded-card border border-dashed border-border-strong bg-accent-soft/40 p-5"
        >
          <h2 id="before-you-write" className="text-base font-semibold">
            Before you write
          </h2>
          <ul className="space-y-2 text-sm text-muted">
            {beforeYouWrite.map((tip) => (
              <li key={tip} className="flex gap-2">
                <Check
                  className="mt-0.5 size-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                {tip}
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  </Container>
);

export default ContactPage;
