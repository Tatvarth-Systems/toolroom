import { MessageSquarePlus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { MailLink } from "@/components/ui/mail-link";

import { Logo } from "./logo";
import { MenuButton } from "./menu-button";
import { SearchPalette } from "./search-palette";
import { ThemeToggle } from "./theme-toggle";

/** Renders the sticky app header: menu button (below lg), logo, tool search, tool request and theme toggle. */
export const SiteHeader = () => (
  <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
    <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-3 px-4 sm:px-6 lg:px-0">
      <div className="flex items-center gap-1 lg:w-64 lg:shrink-0 lg:px-5">
        <MenuButton />
        <Logo />
      </div>
      <div className="flex flex-1 items-center justify-end gap-1 md:justify-between md:gap-4 lg:px-8">
        <SearchPalette />
        <div className="flex items-center gap-1">
          <MailLink
            subject="Tool request"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "hidden md:inline-flex",
            })}
          >
            <MessageSquarePlus aria-hidden="true" />
            Request a tool
          </MailLink>
          <ThemeToggle />
        </div>
      </div>
    </div>
  </header>
);
