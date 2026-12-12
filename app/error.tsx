"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";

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
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p
        className="font-display text-5xl font-bold text-accent"
        aria-hidden="true"
      >
        Oops
      </p>
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="max-w-sm text-muted">
        This page failed to load. Trying again usually works.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <Link href="/" className={buttonVariants({ variant: "secondary" })}>
          Back to home
        </Link>
        <Link href="/contact" className={buttonVariants({ variant: "ghost" })}>
          Report a problem
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;
