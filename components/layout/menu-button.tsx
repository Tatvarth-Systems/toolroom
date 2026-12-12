"use client";

import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";

import { MENU_BUTTON_ID, useShell } from "./shell-provider";

/** Opens the navigation drawer; only shown below the lg breakpoint, where the sidebar is hidden. */
export const MenuButton = () => {
  const { drawerOpen, openDrawer } = useShell();

  return (
    <Button
      id={MENU_BUTTON_ID}
      variant="ghost"
      size="icon"
      onClick={openDrawer}
      aria-expanded={drawerOpen}
      aria-controls="site-nav"
      aria-label="Open navigation"
      className="-ml-2 lg:hidden"
    >
      <Menu />
    </Button>
  );
};
