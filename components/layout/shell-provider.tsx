"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

/** The category and group a page belongs to, when its URL doesn't say (tool pages). */
export type ActiveSection = { category: string; group?: string };

type ShellState = {
  drawerOpen: boolean;
  openDrawer: () => void;
  /** Closes the navigation drawer and hands focus back to the menu button. */
  closeDrawer: () => void;
  /** Closes the drawer without moving focus, e.g. when a link inside it was followed. */
  dismissDrawer: () => void;
  activeSection: ActiveSection | null;
  setActiveSection: (section: ActiveSection | null) => void;
};

export const MENU_BUTTON_ID = "nav-menu-button";

const ShellContext = createContext<ShellState | null>(null);

/** Holds app-shell state shared by the header, sidebar and pages: drawer open state and the active section. */
export const ShellProvider = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<ActiveSection | null>(
    null,
  );
  // Keyed to the path it was opened on, so navigating closes the drawer without an effect.
  const drawerOpen = openPath === pathname;

  const openDrawer = useCallback(() => setOpenPath(pathname), [pathname]);
  const dismissDrawer = useCallback(() => setOpenPath(null), []);
  const closeDrawer = useCallback(() => {
    setOpenPath(null);
    // Wait a frame so the header is no longer inert before moving focus into it.
    requestAnimationFrame(() =>
      document.getElementById(MENU_BUTTON_ID)?.focus(),
    );
  }, []);

  const value = useMemo(
    () => ({
      drawerOpen,
      openDrawer,
      closeDrawer,
      dismissDrawer,
      activeSection,
      setActiveSection,
    }),
    [drawerOpen, openDrawer, closeDrawer, dismissDrawer, activeSection],
  );

  return (
    <ShellContext.Provider value={value}>{children}</ShellContext.Provider>
  );
};

/** Returns the app-shell state; must be used inside ShellProvider. */
export const useShell = (): ShellState => {
  const state = useContext(ShellContext);
  if (!state) throw new Error("useShell must be used inside <ShellProvider>");
  return state;
};

/** Makes its children inert (unfocusable, hidden from assistive tech) while the mobile drawer is open. */
export const InertWhileDrawerOpen = ({ children }: { children: ReactNode }) => {
  const { drawerOpen } = useShell();
  return (
    <div inert={drawerOpen} className="contents">
      {children}
    </div>
  );
};
