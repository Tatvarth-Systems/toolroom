import { Logo } from "./logo";
import { MenuButton } from "./menu-button";
import { SearchPalette } from "./search-palette";
import { ThemeToggle } from "./theme-toggle";
import { TopNav } from "./top-nav";

/**
 * The sticky topbar above the content column. From lg up the logo lives in the
 * sidebar's top strip, which shares this bar's height and bottom edge; below lg
 * the bar carries the menu button and logo itself.
 */
export const SiteHeader = () => (
  <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
    <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-1 lg:hidden">
        <MenuButton />
        <Logo />
      </div>
      <div className="flex flex-1 justify-end md:justify-start">
        <SearchPalette />
      </div>
      <TopNav className="hidden self-stretch md:block" />
      <div className="flex items-center border-border md:ml-1 md:border-l md:pl-3">
        <ThemeToggle />
      </div>
    </div>
  </header>
);
