"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

import type { NavCategory } from "@/catalog";
import { toneClasses } from "@/catalog/tones";
import { ExternalLink } from "@/components/ui/external-link";
import { cn } from "@/lib/utils";

import { useShell } from "./shell-provider";

/** A sidebar category with its icon already rendered on the server. */
export type SidebarCategory = NavCategory & { icon: ReactNode };

export type SidebarLink = {
  title: string;
  href: string;
  icon?: ReactNode;
  /** Shown at the end of the row, e.g. a tool count. */
  count?: number;
};

/**
 * Shared classes for a sidebar row. The current row is raised out of the
 * tinted tray like a key, with an orange bar on the sidebar's edge; nested
 * rows put the bar on their tree line instead.
 */
export const rowClasses = (active: boolean, nested = false): string =>
  cn(
    "relative flex min-h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
    active
      ? "bg-surface font-medium text-foreground shadow-[0_1px_0_var(--border-strong)] before:absolute before:rounded-full before:bg-accent-bright"
      : "text-muted hover:bg-foreground/5 hover:text-foreground",
    active &&
      (nested
        ? "before:inset-y-1 before:-left-[9.5px] before:w-0.5"
        : "before:inset-y-1.5 before:-left-3 before:w-[3px]"),
  );

/** Renders a sidebar section heading, with an optional "All" link to the section's own page. */
export const SidebarHeading = ({
  id,
  children,
  href,
  linkLabel,
}: {
  id: string;
  children: ReactNode;
  href?: string;
  /** Accessible name for the "All" link, e.g. "All categories". */
  linkLabel?: string;
}) => (
  <div className="mb-1 flex items-baseline justify-between px-2.5">
    <h2
      id={id}
      className="font-display text-[13px] font-semibold tracking-normal text-foreground"
    >
      {children}
    </h2>
    {href && (
      <Link
        href={href}
        aria-label={linkLabel}
        className="rounded text-xs text-muted transition-colors hover:text-accent"
      >
        All
      </Link>
    )}
  </div>
);

/** Renders a live tool count, or "Soon" for a section whose tools are all still planned. */
const Count = ({ live }: { live: number }) =>
  live > 0 ? (
    <span className="ml-auto font-mono text-xs text-muted tabular-nums">
      {live}
    </span>
  ) : (
    <span className="ml-auto text-[11px] text-muted">Soon</span>
  );

/** Returns whether a link is the current page, or (with matchPrefix) a page below it. */
const isCurrent = (pathname: string, href: string, matchPrefix: boolean) =>
  pathname === href || (matchPrefix && pathname.startsWith(`${href}/`));

/** Renders a list of plain sidebar links (roles, site pages), optionally under a heading. */
export const SidebarLinks = ({
  id,
  title,
  links,
  matchPrefix = false,
  external = false,
  heading,
  className,
}: {
  id: string;
  /** Accessible name of the nav; also the visible heading unless `heading` is false. */
  title: string;
  links: readonly SidebarLink[];
  /** Also highlight a link when the current page is below it, e.g. /for/students under /for. */
  matchPrefix?: boolean;
  /** The links go to another site, so they open in a new tab and are never current. */
  external?: boolean;
  /** Heading props, or false to label the nav without a visible heading. */
  heading?: { href: string; linkLabel: string } | false;
  className?: string;
}) => {
  const pathname = usePathname();

  return (
    <nav
      aria-labelledby={heading === false ? undefined : id}
      aria-label={heading === false ? title : undefined}
      className={className}
    >
      {heading !== false && (
        <SidebarHeading id={id} {...heading}>
          {title}
        </SidebarHeading>
      )}
      <ul className="space-y-px">
        {links.map((link) => {
          if (external)
            return (
              <li key={link.href}>
                <ExternalLink
                  href={link.href}
                  showIcon
                  className={rowClasses(false)}
                >
                  {link.title}
                </ExternalLink>
              </li>
            );
          const active = isCurrent(pathname, link.href, matchPrefix);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={rowClasses(active)}
              >
                {link.icon}
                <span className="truncate">{link.title}</span>
                {link.count !== undefined && <Count live={link.count} />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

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
      <SidebarHeading
        id="sidebar-categories"
        href="/categories"
        linkLabel="All categories"
      >
        Categories
      </SidebarHeading>
      <ul className="space-y-px">
        {categories.map((category) => {
          const inCategory = current?.category === category.slug;
          const open = toggled[category.slug] ?? inCategory;
          const onCategoryPage = pathname === category.href;
          const groupsId = `sidebar-groups-${category.slug}`;
          return (
            <li key={category.slug}>
              <div className="flex items-center gap-0.5">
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
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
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
                className="my-0.5 ml-4.25 space-y-px border-l border-border-strong pl-2"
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
                          rowClasses(active, true),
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

/** The topbar's primary links as a 2×2 grid at the top of the drawer, for screens too narrow for the topbar to show them. */
export const SidebarQuickLinks = ({
  links,
  className,
}: {
  links: readonly SidebarLink[];
  className?: string;
}) => {
  const pathname = usePathname();

  return (
    <nav aria-label="Site" className={className}>
      <ul className="grid grid-cols-2 gap-1.5">
        {links.map((link) => {
          const active = isCurrent(pathname, link.href, true);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center justify-center rounded-md border text-sm font-medium transition-colors",
                  active
                    ? "border-accent-bright bg-surface text-foreground"
                    : "border-border-strong bg-surface text-muted hover:text-foreground",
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
