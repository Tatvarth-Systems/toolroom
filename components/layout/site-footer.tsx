import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { getActiveCategories } from "@/catalog";
import { Container } from "@/components/ui/container";
import { companyLink, siteConfig, type NavItem } from "@/lib/site-config";

import { Logo } from "./logo";

/** Renders one titled column of footer links. */
const FooterColumn = ({
  title,
  links,
}: {
  title: string;
  links: readonly NavItem[];
}) => (
  <div className="space-y-3">
    <h2 className="font-sans text-sm font-semibold tracking-normal">{title}</h2>
    <ul className="space-y-2 text-sm">
      {links.map((link) => (
        <li key={link.href}>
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

/** Renders the footer: brand blurb, category and site links, and the low-key Tatvarth Systems note. */
export const SiteFooter = () => {
  const categories = getActiveCategories().map((category) => ({
    title: category.name,
    href: `/categories/${category.slug}`,
  }));

  return (
    <footer className="mt-24 border-t border-border bg-surface-muted/40">
      <Container className="grid grid-cols-2 gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm space-y-3 md:col-span-1">
          <Logo />
          <p className="text-sm leading-relaxed text-muted">
            {siteConfig.description}
          </p>
        </div>
        <FooterColumn title="Categories" links={categories} />
        <FooterColumn title="ToolRoom" links={siteConfig.footerNav} />
        <FooterColumn title="Legal" links={siteConfig.legalNav} />
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Built and maintained by{" "}
            <a
              href={companyLink("footer")}
              className="inline-flex items-center gap-0.5 font-medium text-foreground underline-offset-4 hover:underline"
            >
              {siteConfig.companyName}
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
            . We build custom software for growing businesses.
          </p>
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}
          </p>
        </Container>
      </div>
    </footer>
  );
};
