import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

/** Root 404 page, shown for unmatched URLs and for notFound() calls without a closer boundary. */
const NotFound = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="font-mono text-sm font-medium text-accent">404</p>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="max-w-sm text-muted">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/tools" className={buttonVariants()}>
          Browse all tools
        </Link>
        <Link href="/" className={buttonVariants({ variant: "secondary" })}>
          Back to home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
