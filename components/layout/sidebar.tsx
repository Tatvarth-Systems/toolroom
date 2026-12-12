import { createElement } from "react";
import {
  FolderTree,
  House,
  Info,
  LayoutGrid,
  Mail,
  Users,
  type LucideIcon,
} from "lucide-react";

import { getActiveAudiences, getCategory, getNavTree } from "@/catalog";
import { siteConfig } from "@/lib/site-config";

import { SidebarFrame } from "./sidebar-frame";
import {
  SidebarCategories,
  SidebarLinks,
  type SidebarCategory,
  type SidebarLink,
} from "./sidebar-nav";
import { SidebarYourTools } from "./sidebar-your-tools";

const browseIcons: Record<string, LucideIcon> = {
  "/": House,
  "/tools": LayoutGrid,
  "/categories": FolderTree,
  "/for": Users,
};

const siteIcons: Record<string, LucideIcon> = {
  "/about": Info,
  "/contact": Mail,
};

/** Adds a small icon to each link when one is defined for its href. */
const withIcons = (
  links: readonly { title: string; href: string }[],
  icons: Record<string, LucideIcon>,
): SidebarLink[] =>
  links.map((link) => ({
    ...link,
    icon:
      icons[link.href] &&
      createElement(icons[link.href], {
        className: "size-4 shrink-0",
        "aria-hidden": true,
      }),
  }));

/**
 * The site sidebar: the visitor's tools, directory links, every category with
 * its groups, roles and site pages. It lists sections, never individual
 * tools, so it stays the same size however large the catalog grows.
 */
export const Sidebar = () => {
  const categories: SidebarCategory[] = getNavTree().map((category) => {
    const icon = getCategory(category.slug)?.icon;
    return {
      ...category,
      icon: icon && createElement(icon, { "aria-hidden": true }),
    };
  });
  const roles = getActiveAudiences().map((audience) => ({
    title: audience.name,
    href: `/for/${audience.slug}`,
  }));

  return (
    <SidebarFrame>
      <div className="space-y-6">
        <SidebarYourTools />
        <SidebarLinks
          id="sidebar-browse"
          title="Browse"
          links={withIcons(siteConfig.browseNav, browseIcons)}
        />
        <SidebarCategories categories={categories} />
        <SidebarLinks
          id="sidebar-roles"
          title="By role"
          links={roles}
          matchPrefix
        />
        <SidebarLinks
          id="sidebar-site"
          title={siteConfig.name}
          links={withIcons(siteConfig.siteNav, siteIcons)}
        />
      </div>
    </SidebarFrame>
  );
};
