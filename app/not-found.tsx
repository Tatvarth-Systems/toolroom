import type { Metadata } from "next";
import Link from "next/link";

import { getAllTools, getCategoryOverview, getFeaturedTools } from "@/catalog";
import { IconChip } from "@/components/catalog/icon-chip";
import { ToolGrid } from "@/components/catalog/tool-grid";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Page not found",
};

/** Root 404 page: search, popular tools and every category, so a dead link still leads somewhere useful. */
const NotFound = () => (
  <Container className="space-y-14 py-14 sm:py-20">
    <div className="relative overflow-hidden rounded-card border border-border bg-surface">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-pegboard [mask-image:radial-gradient(ellipse_70%_100%_at_100%_0%,black,transparent_70%)]"
      />
      <div className="relative max-w-2xl space-y-5 p-6 sm:p-10">
        <p className="font-display text-6xl font-bold tracking-tight text-accent sm:text-7xl">
          404
        </p>
        <h1 className="text-3xl font-semibold sm:text-4xl">
          This page isn’t on the shelf
        </h1>
        <p className="text-muted">
          The page you’re looking for doesn’t exist or has moved. Search for the
          tool you need, or start from a category below.
        </p>
        <SearchTrigger toolCount={getAllTools().length} />
        <div className="flex flex-wrap gap-3">
          <Link href="/" className={buttonVariants()}>
            Back to home
          </Link>
          <Link
            href="/tools"
            className={buttonVariants({ variant: "secondary" })}
          >
            All tools
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({ variant: "ghost" })}
          >
            Report a broken link
          </Link>
        </div>
      </div>
    </div>
    <section aria-labelledby="popular" className="space-y-4">
      <h2 id="popular" className="text-lg font-semibold">
        Popular tools
      </h2>
      <ToolGrid tools={getFeaturedTools(3)} />
    </section>
    <nav aria-labelledby="all-categories" className="space-y-4">
      <h2 id="all-categories" className="text-lg font-semibold">
        Categories
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {getCategoryOverview().map((category) => (
          <li key={category.slug}>
            <Link
              href={`/categories/${category.slug}`}
              className="flex items-center gap-3 rounded-md border border-transparent p-2 transition-colors hover:border-border hover:bg-surface"
            >
              <IconChip icon={category.icon} tone={category.tone} size="sm" />
              <span className="text-sm font-medium">{category.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  </Container>
);

export default NotFound;
