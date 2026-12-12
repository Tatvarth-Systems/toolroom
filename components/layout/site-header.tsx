import Link from "next/link";
import { Search } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/site-config";

import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

/** Renders the sticky site header with logo, navigation, search and theme toggle. */
export const SiteHeader = () => (
  <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
    >
      Skip to content
    </a>
    <Container className="relative flex h-16 items-center gap-6">
      <Logo />
      <NavLinks items={siteConfig.mainNav} />
      <div className="ml-auto flex items-center gap-1">
        {/* Swapped for the ⌘K search palette once the catalog exists. */}
        <Link
          href="/tools"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label="Search tools"
        >
          <Search />
        </Link>
        <ThemeToggle />
        <MobileNav items={siteConfig.mainNav} />
      </div>
    </Container>
  </header>
);
