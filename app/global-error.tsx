"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { THEME_STORAGE_KEY } from "@/lib/theme";

import "./globals.css";

type GlobalErrorProps = {
  error: unknown;
  retry: () => void;
};

/** Replaces the root layout when it crashes, so it renders its own document, styles and theme. */
const GlobalError = ({ error, retry }: GlobalErrorProps) => {
  useEffect(() => {
    // TODO: forward to an error-reporting service once one is wired up.
    console.error(error);
  }, [error]);

  useEffect(() => {
    // The root layout's theme script doesn't run here, so apply the theme by hand.
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      const dark = stored
        ? stored === "dark"
        : matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", dark);
    } catch {
      // Storage blocked: keep the light theme.
    }
  }, []);

  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <title>{`Something went wrong | ${siteConfig.name}`}</title>
        <h1 className="text-3xl font-semibold">Something went wrong</h1>
        <p className="max-w-sm text-muted">
          {siteConfig.name} failed to load. Please try again.
        </p>
        <Button onClick={() => retry()}>Try again</Button>
      </body>
    </html>
  );
};

export default GlobalError;
