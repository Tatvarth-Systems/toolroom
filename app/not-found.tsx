import type { Metadata } from "next";
import Link from "next/link";

import { getAllTools, getFeaturedTools } from "@/catalog";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Page not found",
};

/** Root 404 page: offers search and popular tools so a dead link still leads somewhere useful. */
const NotFound = () => (
  <Container className="space-y-14 py-16 sm:py-24">
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-mono text-sm font-medium text-accent">404</p>
      <h1 className="text-3xl font-bold sm:text-4xl">Page not found</h1>
      <p className="max-w-md text-muted">
        The page you’re looking for doesn’t exist or has moved. Try searching
        for the tool you need.
      </p>
      <SearchTrigger toolCount={getAllTools().length} />
      <Link href="/" className={buttonVariants({ variant: "ghost" })}>
        Back to home
      </Link>
    </div>
    <section aria-labelledby="popular" className="space-y-5">
      <h2 id="popular" className="text-xl font-bold">
        Popular tools
      </h2>
      <ToolGrid tools={getFeaturedTools(3)} />
    </section>
  </Container>
);

export default NotFound;
