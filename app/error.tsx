"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

/** Route-level error fallback that logs the error and offers a retry or a way home. */
const ErrorPage = ({ error, retry }: ErrorPageProps) => {
  useEffect(() => {
    // TODO: forward to an error-reporting service once one is wired up.
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="max-w-sm text-sm opacity-80">
        This page failed to load. Trying again usually works.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-foreground/20 px-4 py-2 text-sm font-medium"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
};

export default ErrorPage;
