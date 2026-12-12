import Link from "next/link";

import { getActiveAudiences, getCategoryOverview } from "@/catalog";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { companyLink, siteConfig, type NavItem } from "@/lib/site-config";
import { cn } from "@/lib/utils";

import { Logo } from "./logo";

/** Renders one titled column of footer links, optionally split into two columns on wider screens. */
const FooterColumn = ({
  title,
  links,
  split = false,
  className,
}: {
  title: string;
  links: readonly NavItem[];
  split?: boolean;
  className?: string;
}) => (
  <div className={cn("space-y-3", className)}>
    <h2 className="text-sm font-medium tracking-normal">{title}</h2>
    <ul className={cn("space-y-2 text-sm", split && "sm:columns-2 sm:gap-6")}>
      {links.map((link) => (
        <li key={link.href} className="break-inside-avoid">
          <Link
            href={link.href}
            className="text-muted transition-colors hover:text-foreground"
          >
            {link.title}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

/** Renders the footer: brand note, category, role and site links, and the Tatvarth Systems line. */
export const SiteFooter = () => {
  const categories = getCategoryOverview().map((category) => ({
    title: category.name,
    href: `/categories/${category.slug}`,
  }));
  const roles = getActiveAudiences().map((audience) => ({
    title: audience.name,
    href: `/for/${audience.slug}`,
  }));
  const site = [
    { title: "All tools", href: "/tools" },
    ...siteConfig.siteNav,
    ...siteConfig.legalNav,
  ];

  return (
    <footer className="mt-24 border-t border-border">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,0.8fr)_minmax(0,0.8fr)]">
        <div className="col-span-2 max-w-xs space-y-3 lg:col-span-1">
          <Logo />
          <p className="text-sm leading-relaxed text-muted">
            {siteConfig.description}
          </p>
        </div>
        <FooterColumn
          title="Categories"
          links={categories}
          split
          className="col-span-2 lg:col-span-1"
        />
        <FooterColumn title="By role" links={roles} />
        <FooterColumn title={siteConfig.name} links={site} />
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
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
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}. All rights
            reserved.
          </p>
        </Container>
      </div>
    </footer>
  );
};
