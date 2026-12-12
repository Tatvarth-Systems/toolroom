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
    <div className="max-w-2xl space-y-5">
      <p className="font-mono text-sm font-medium text-accent">404</p>
      <h1 className="text-3xl font-semibold sm:text-4xl">Page not found</h1>
      <p className="text-muted">
        The page you’re looking for doesn’t exist or has moved. Search for the
        tool you need, or start from a category below.
      </p>
      <SearchTrigger toolCount={getAllTools().length} />
      <Link href="/" className={buttonVariants({ variant: "secondary" })}>
        Back to home
      </Link>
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
              className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-surface-muted"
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
