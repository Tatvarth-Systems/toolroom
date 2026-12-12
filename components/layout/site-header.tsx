import { Container } from "@/components/ui/container";
import { SkipLink } from "@/components/ui/skip-link";
import { siteConfig } from "@/lib/site-config";

import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { SearchPalette } from "./search-palette";
import { ThemeToggle } from "./theme-toggle";

/** Renders the sticky site header with logo, navigation, search and theme toggle. */
export const SiteHeader = () => (
  <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
    <SkipLink />
    <Container className="relative flex h-16 items-center gap-6">
      <Logo />
      <NavLinks items={siteConfig.mainNav} />
      <div className="ml-auto flex items-center gap-1">
        <SearchPalette />
        <ThemeToggle />
        <MobileNav items={siteConfig.mainNav} />
      </div>
    </Container>
  </header>
);
