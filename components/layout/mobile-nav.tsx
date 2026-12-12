"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { NavItem } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** Renders the menu button and slide-down link list shown below the md breakpoint. */
export const MobileNav = ({ items }: { items: readonly NavItem[] }) => {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  // Keyed to the path it was opened on, so navigating closes it without an effect.
  const open = openPath === pathname;

  return (
    <div className="md:hidden">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpenPath(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X /> : <Menu />}
      </Button>
      {open && (
        <nav
          id="mobile-nav"
          className="absolute inset-x-0 top-full border-b border-border bg-background px-4 pt-2 pb-4 shadow-lg"
        >
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "block rounded-lg px-3 py-2.5 text-base font-medium",
                    pathname === item.href
                      ? "bg-surface-muted text-foreground"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
};
