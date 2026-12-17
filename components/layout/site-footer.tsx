import type { ReactNode } from "react";
import Link from "next/link";

import { getCategoryOverview } from "@/catalog";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { MailLink } from "@/components/ui/mail-link";
import { companyLink, siteConfig, type NavItem } from "@/lib/site-config";
import { cn } from "@/lib/utils";

import { Logo } from "./logo";

const linkClass = "text-muted transition-colors hover:text-foreground";

/** Renders one titled column of footer links, optionally split into two columns on wider screens. */
const FooterColumn = ({
  title,
  links,
  extra,
  split = false,
  className,
}: {
  title: string;
  links: readonly NavItem[];
  /** Extra list items after the links, e.g. a mail link. */
  extra?: ReactNode;
  split?: boolean;
  className?: string;
}) => (
  <div className={cn("space-y-3", className)}>
    <h2 className="font-display text-sm font-semibold tracking-normal">
      {title}
    </h2>
    <ul className={cn("space-y-2 text-sm", split && "sm:columns-2 sm:gap-6")}>
      {links.map((link) => (
        <li key={link.href} className="break-inside-avoid">
          <Link href={link.href} className={linkClass}>
            {link.title}
          </Link>
        </li>
      ))}
      {extra}
    </ul>
  </div>
);

/** Renders the footer: brand note, browse, category and ToolRoom links, then the legal bar. */
export const SiteFooter = () => {
  const categories = getCategoryOverview().map((category) => ({
    title: category.name,
    href: `/categories/${category.slug}`,
  }));

  return (
    <footer className="mt-20 border-t border-border bg-sidebar">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,1.8fr)_minmax(0,0.8fr)]">
        <div className="col-span-2 max-w-xs space-y-3 md:col-span-4 xl:col-span-1">
          <Logo />
          <p className="text-sm leading-relaxed text-muted">
            {siteConfig.description}
          </p>
        </div>
        <FooterColumn title="Browse" links={siteConfig.browseNav} />
        <FooterColumn
          title="Categories"
          links={categories}
          split
          className="col-span-2 row-start-3 md:row-start-auto xl:col-span-1"
        />
        <FooterColumn
          title={siteConfig.name}
          links={siteConfig.siteNav}
          extra={
            <li>
              <MailLink subject="Tool request" className={linkClass}>
                Request a tool
              </MailLink>
            </li>
          }
        />
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col gap-3 py-5 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>
            Built and maintained by{" "}
            <ExternalLink
              href={companyLink("footer")}
              showIcon
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              {siteConfig.companyName}
            </ExternalLink>
            , an engineering company building custom software for businesses.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>
              © {new Date().getFullYear()} {siteConfig.legalName}
            </p>
            <ul aria-label="Legal" className="flex gap-4">
              {siteConfig.legalNav.map((link) => (
                <li key={link.href}>
                  <ExternalLink
                    href={link.href}
                    className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
                  >
                    {link.title}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </div>
    </footer>
  );
};
