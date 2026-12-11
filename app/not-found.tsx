import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

/** Root 404 page, shown for unmatched URLs and for notFound() calls without a closer boundary. */
const NotFound = () => {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="max-w-sm text-sm opacity-80">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <Link
        href="/"
        className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background"
      >
        Back to home
      </Link>
    </main>
  );
};

export default NotFound;
