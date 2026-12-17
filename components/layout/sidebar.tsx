import { createElement } from "react";
import { LayoutGrid, MessageSquarePlus } from "lucide-react";

import {
  getActiveAudiences,
  getAllTools,
  getCategory,
  getNavTree,
} from "@/catalog";
import { buttonVariants } from "@/components/ui/button";
import { MailLink } from "@/components/ui/mail-link";
import { siteConfig } from "@/lib/site-config";

import { SidebarFrame } from "./sidebar-frame";
import {
  SidebarCategories,
  SidebarLinks,
  SidebarQuickLinks,
  type SidebarCategory,
} from "./sidebar-nav";
import { SidebarYourTools } from "./sidebar-your-tools";

/**
 * The site sidebar: the whole catalog (all tools, the visitor's tools, every
 * category with its groups, and roles), with "Request a tool" pinned below.
 * It lists sections, never individual tools, so it stays the same size however
 * large the catalog grows. Pages about ToolRoom live in the topbar and footer;
 * below md, where the topbar has no room for them, the drawer opens with them.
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
    <SidebarFrame
      footer={
        <MailLink
          subject="Tool request"
          className={buttonVariants({
            variant: "secondary",
            size: "sm",
            className: "w-full",
          })}
        >
          <MessageSquarePlus aria-hidden="true" />
          Request a tool
        </MailLink>
      }
    >
      <div className="space-y-6">
        <SidebarQuickLinks
          links={siteConfig.primaryNav}
          className="md:hidden"
        />
        <SidebarLinks
          id="sidebar-directory"
          title="Directory"
          heading={false}
          links={[
            {
              title: "All tools",
              href: "/tools",
              count: getAllTools().length,
              icon: (
                <LayoutGrid className="size-4 shrink-0" aria-hidden="true" />
              ),
            },
          ]}
        />
        <SidebarYourTools />
        <SidebarCategories categories={categories} />
        <SidebarLinks
          id="sidebar-roles"
          title="By role"
          heading={{ href: "/for", linkLabel: "All roles" }}
          links={roles}
          matchPrefix
        />
        <SidebarLinks
          id="sidebar-legal"
          title="Legal"
          links={siteConfig.legalNav}
          external
          className="md:hidden"
        />
      </div>
    </SidebarFrame>
  );
};
