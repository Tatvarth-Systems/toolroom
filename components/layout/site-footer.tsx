import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/ui/container";
import { companyLink, siteConfig } from "@/lib/site-config";

import { Logo } from "./logo";

/** Renders the footer: brand blurb, site links and the low-key Tatvarth Systems note. */
export const SiteFooter = () => (
  <footer className="mt-24 border-t border-border bg-surface-muted/40">
    <Container className="grid gap-10 py-12 md:grid-cols-[1.5fr_1fr]">
      <div className="max-w-sm space-y-3">
        <Logo />
        <p className="text-sm leading-relaxed text-muted">
          {siteConfig.description}
        </p>
      </div>
      <nav aria-label="Footer">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          {siteConfig.footerNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="text-muted transition-colors hover:text-foreground"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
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
