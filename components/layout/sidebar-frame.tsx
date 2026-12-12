"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Logo } from "./logo";
import { useShell } from "./shell-provider";

/** Media query for the breakpoint where the sidebar is always visible (Tailwind's `lg`). */
const DESKTOP_QUERY = "(min-width: 64rem)";

/**
 * The sidebar's container. From lg up it is a full-height sticky column at the
 * left edge, with the logo on top, so it and the topbar form one frame; below
 * lg the same element becomes an off-canvas drawer, so the navigation is
 * rendered once rather than duplicated for mobile.
 */
export const SidebarFrame = ({
  children,
  footer,
}: {
  children: ReactNode;
  /** Pinned below the scrolling navigation, always in view. */
  footer?: ReactNode;
}) => {
  const { drawerOpen, closeDrawer, dismissDrawer } = useShell();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    // Wait a frame so the drawer is visible (and the header inert) before moving focus into it.
    const frame = requestAnimationFrame(() => closeRef.current?.focus());

    /** Closes the drawer on Escape. */
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    // Growing the window past lg turns the drawer back into the sidebar, so drop the modal state.
    const desktop = window.matchMedia(DESKTOP_QUERY);
    desktop.addEventListener("change", dismissDrawer);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      root.style.overflow = previousOverflow;
      desktop.removeEventListener("change", dismissDrawer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, closeDrawer, dismissDrawer]);

  /** Closes the drawer when a link inside it is followed, including one to the current page. */
  const onClick = (event: MouseEvent<HTMLElement>) => {
    if (drawerOpen && (event.target as HTMLElement).closest("a")) {
      dismissDrawer();
    }
  };

  return (
    <>
      {drawerOpen && (
        <div
          aria-hidden="true"
          onClick={closeDrawer}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <aside
        id="site-nav"
        aria-label="Site navigation"
        role={drawerOpen ? "dialog" : undefined}
        aria-modal={drawerOpen || undefined}
        onClick={onClick}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-sidebar duration-200 ease-out",
          "lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:w-64 lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:self-start lg:transition-none",
          // Visibility flips instantly on open (so focus can move in) but waits for the slide-out on close.
          drawerOpen
            ? "visible translate-x-0 shadow-2xl transition-[translate]"
            : "transition-[translate,visibility] max-lg:invisible max-lg:-translate-x-full",
        )}
      >
        {/* Same height and bottom edge as the topbar, so the two read as one bar. */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-5">
          <Logo />
          <Button
            ref={closeRef}
            variant="ghost"
            size="icon"
            onClick={closeDrawer}
            aria-label="Close navigation"
            className="-mr-2 lg:hidden"
          >
            <X />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pt-4 pb-6">
          {children}
        </div>
        {footer && (
          <div className="shrink-0 border-t border-border p-3">{footer}</div>
        )}
      </aside>
    </>
  );
};
