"use client";

import { useEffect } from "react";

import { useShell, type ActiveSection } from "./shell-provider";

/** Tells the sidebar which category and group the current page belongs to; renders nothing. */
export const ActiveNav = ({ category, group }: ActiveSection) => {
  const { setActiveSection } = useShell();

  useEffect(() => {
    setActiveSection({ category, group });
    return () => setActiveSection(null);
  }, [category, group, setActiveSection]);

  return null;
};
