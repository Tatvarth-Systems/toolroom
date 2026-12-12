"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** Returns "page" on the link's own page, "true" on pages below it (e.g. a tool under Tools), or nothing. */
const currentState = (pathname: string, href: string) => {
  if (pathname === href) return "page";
  if (pathname.startsWith(`${href}/`)) return "true";
  return undefined;
};

/** The topbar's primary links; the current section is underlined on the bar's bottom edge. */
export const TopNav = ({ className }: { className?: string }) => {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className={cn("h-full", className)}>
      <ul className="flex h-full items-stretch gap-1">
        {siteConfig.primaryNav.map((link) => {
          const current = currentState(pathname, link.href);
          return (
            <li key={link.href} className="flex">
              <Link
                href={link.href}
                aria-current={current}
                className={cn(
                  "relative flex items-center px-3 text-sm font-medium transition-colors",
                  "after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full",
                  current
                    ? "text-foreground after:bg-accent-bright"
                    : "text-muted after:bg-transparent hover:text-foreground hover:after:bg-border-strong",
                )}
              >
                {link.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
