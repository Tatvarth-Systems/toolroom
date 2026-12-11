"use client";

import { useEffect } from "react";

import { siteConfig } from "@/lib/site-config";

import "./globals.css";

type GlobalErrorProps = {
  error: unknown;
  retry: () => void;
};

/** Replaces the root layout when it crashes, so it renders its own document and styles. */
const GlobalError = ({ error, retry }: GlobalErrorProps) => {
  useEffect(() => {
    // TODO: forward to an error-reporting service once one is wired up.
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <title>{`Something went wrong | ${siteConfig.name}`}</title>
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="max-w-sm text-sm opacity-80">
          {siteConfig.name} failed to load. Please try again.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Try again
        </button>
      </body>
    </html>
  );
};

export default GlobalError;
