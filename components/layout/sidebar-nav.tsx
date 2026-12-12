"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

import type { NavCategory } from "@/catalog";
import { toneClasses } from "@/catalog/tones";
import { cn } from "@/lib/utils";

import { useShell } from "./shell-provider";

/** A sidebar category with its icon already rendered on the server. */
export type SidebarCategory = NavCategory & { icon: ReactNode };

export type SidebarLink = { title: string; href: string; icon?: ReactNode };

/** Shared classes for a sidebar row, highlighted when it is the current page or section. */
export const rowClasses = (active: boolean): string =>
  cn(
    "flex min-h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
    active
      ? "bg-surface-muted font-medium text-foreground"
      : "text-muted hover:bg-surface-muted hover:text-foreground",
  );

/** Renders a small uppercase heading above a sidebar section. */
export const SidebarHeading = ({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) => (
  <h2
    id={id}
    className="mb-1 px-2.5 text-[11px] font-medium tracking-wider text-muted uppercase"
  >
    {children}
  </h2>
);

/** Renders a titled list of plain links (Browse, Roles, About), highlighting the current page. */
export const SidebarLinks = ({
  id,
  title,
  links,
  matchPrefix = false,
}: {
  id: string;
  title: string;
  links: readonly SidebarLink[];
  /** Also highlight a link when the current page is below it, e.g. /for/students under /for. */
  matchPrefix?: boolean;
}) => {
  const pathname = usePathname();

  return (
    <nav aria-labelledby={id}>
      <SidebarHeading id={id}>{title}</SidebarHeading>
      <ul className="space-y-px">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (matchPrefix && pathname.startsWith(`${link.href}/`));
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={rowClasses(active)}
              >
                {link.icon}
                <span className="truncate">{link.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

/** Renders a live tool count, or "Soon" for a section whose tools are all still planned. */
const Count = ({ live }: { live: number }) =>
  live > 0 ? (
    <span className="ml-auto font-mono text-xs text-muted tabular-nums">
      {live}
    </span>
  ) : (
    <span className="ml-auto text-[11px] text-muted/80">Soon</span>
  );

/** Returns the category and group slugs in a /categories/<category>/<group> path. */
const sectionFromPath = (pathname: string) => {
  const [, root, category, group] = pathname.split("/");
  return root === "categories" && category ? { category, group } : null;
};

/** The category tree: each category links to its page and expands to show its groups. */
export const SidebarCategories = ({
  categories,
}: {
  categories: readonly SidebarCategory[];
}) => {
  const pathname = usePathname();
  const { activeSection } = useShell();
  const current = sectionFromPath(pathname) ?? activeSection;
  // Only explicit toggles are stored; otherwise the current category is open and the rest closed.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  return (
    <nav aria-labelledby="sidebar-categories">
      <SidebarHeading id="sidebar-categories">Categories</SidebarHeading>
      <ul className="space-y-px">
        {categories.map((category) => {
          const inCategory = current?.category === category.slug;
          const open = toggled[category.slug] ?? inCategory;
          const onCategoryPage = pathname === category.href;
          const groupsId = `sidebar-groups-${category.slug}`;
          return (
            <li key={category.slug}>
              <div className="group/row flex items-center gap-0.5">
                <Link
                  href={category.href}
                  aria-current={onCategoryPage ? "page" : undefined}
                  className={cn(
                    rowClasses(onCategoryPage),
                    "min-w-0 flex-1",
                    inCategory && !onCategoryPage && "text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex shrink-0 [&_svg]:size-4",
                      toneClasses[category.tone],
                    )}
                  >
                    {category.icon}
                  </span>
                  <span className="truncate">{category.shortName}</span>
                  <Count live={category.toolCount} />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setToggled((state) => ({
                      ...state,
                      [category.slug]: !open,
                    }))
                  }
                  aria-expanded={open}
                  aria-controls={groupsId}
                  aria-label={`${open ? "Hide" : "Show"} ${category.name} groups`}
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                >
                  <ChevronRight
                    aria-hidden="true"
                    className={cn(
                      "size-4 transition-transform",
                      open && "rotate-90",
                    )}
                  />
                </button>
              </div>
              <ul
                id={groupsId}
                hidden={!open}
                className="my-0.5 ml-4.25 space-y-px border-l border-border pl-2"
              >
                {category.groups.map((group) => {
                  const active =
                    pathname === group.href ||
                    (inCategory && current?.group === group.slug);
                  return (
                    <li key={group.slug}>
                      <Link
                        href={group.href}
                        aria-current={
                          pathname === group.href ? "page" : undefined
                        }
                        className={cn(
                          rowClasses(active),
                          "min-h-7 text-[13px]",
                        )}
                      >
                        <span className="truncate">{group.name}</span>
                        {group.toolCount > 0 && (
                          <span className="ml-auto font-mono text-xs text-muted tabular-nums">
                            {group.toolCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
