import {
  ArrowUpRight,
  Briefcase,
  Bug,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";

import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/seo";
import { companyLink, contactMailto, siteConfig } from "@/lib/site-config";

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
  href: string;
  cta: string;
  external?: boolean;
};

const channels: Channel[] = [
  {
    icon: Lightbulb,
    title: "Request a tool",
    body: "Tell us what you were trying to do and what would have helped. Requests shape what we build next.",
    href: contactMailto("Tool request"),
    cta: "Suggest a tool",
  },
  {
    icon: Bug,
    title: "Report a problem",
    body: "Something broken or giving a wrong result? Include the tool name, your browser and, if you can, an example input.",
    href: contactMailto("Problem report"),
    cta: "Report a problem",
  },
  {
    icon: Briefcase,
    title: "Work with Tatvarth Systems",
    body: "Need software built around your own workflow? The team behind ToolRoom builds custom software for businesses.",
    href: companyLink("contact"),
    cta: `Visit ${siteConfig.companyName}`,
    external: true,
  },
];

/** Contact page: three clear reasons to get in touch, all by email or a link (no forms, no tracking). */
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
        lead={
          <>
            The quickest way to reach the team is email at{" "}
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="font-medium text-accent underline-offset-4 hover:underline"
            >
              {siteConfig.contactEmail}
            </a>
            .
          </>
        }
      />
    </div>

    <ul className="grid gap-4 md:grid-cols-3">
      {channels.map(({ icon: Icon, title, body, href, cta, external }) => (
        <li key={title}>
          <Card className="flex h-full flex-col gap-4 p-6">
            <Icon className="size-6 text-accent-bright" aria-hidden="true" />
            <div className="space-y-2">
              <h2 className="text-lg font-bold">{title}</h2>
              <p className="text-sm leading-relaxed text-muted">{body}</p>
            </div>
            <a
              href={href}
              className={buttonVariants({
                variant: "secondary",
                size: "sm",
                className: "mt-auto self-start",
              })}
            >
              {cta}
              {external && <ArrowUpRight aria-hidden="true" />}
            </a>
          </Card>
        </li>
      ))}
    </ul>
  </Container>
);

export default ContactPage;
